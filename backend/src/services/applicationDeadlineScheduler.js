
const cron = require('node-cron');

const PharmacyApplication = require('../models/PharmacyApplication');
const User = require('../models/User');

const {
  sendAdminDeadlineReminder
} = require('./emailService');

const ONE_HOUR = 60 * 60 * 1000;
  
// Check pharmacy application deadlines
const checkApplicationDeadlines = async () => {
  try {
    const now = new Date();

    // Get all pending and under-review applications
    const applications = await PharmacyApplication.find({
      status: { $in: ['pending', 'under_review'] }
    }).select(
      'pharmacyName email responseDeadline createdAt deadlineReminderSentAt overdueNotificationSentAt'
    );

    if (!applications.length) {
      return;
    }

    // Get admin email addresses
    const admins = await User.find({
      role: 'admin'
    })
      .select('email')
      .lean();

    const adminEmails = admins
      .map((admin) => admin.email)
      .filter(Boolean);

    if (!adminEmails.length) {
      console.warn('No admin email addresses found.');
      return;
    }

    for (const application of applications) {
      try {
        // Fallback for older applications without responseDeadline
        const deadline = application.responseDeadline
          || new Date(
            new Date(application.createdAt).getTime() + 24 * ONE_HOUR
          );

        const remainingTime = deadline.getTime() - now.getTime();

        const isOverdue = remainingTime <= 0;

        const isApproachingDeadline =
          remainingTime > 0 &&
          remainingTime <= ONE_HOUR;

        let reminderType = null;
        let trackingField = null;

        if (
          isOverdue &&
          !application.overdueNotificationSentAt
        ) {
          reminderType = 'overdue';
          trackingField = 'overdueNotificationSentAt';
        } else if (
          isApproachingDeadline &&
          !application.deadlineReminderSentAt
        ) {
          reminderType = 'reminder';
          trackingField = 'deadlineReminderSentAt';
        }

        if (!reminderType) {
          continue;
        }

        // Claim notification before sending to prevent duplicates
        const claimedApplication =
          await PharmacyApplication.findOneAndUpdate(
            {
              _id: application._id,
              status: { $in: ['pending', 'under_review'] },
              [trackingField]: null
            },
            {
              $set: {
                [trackingField]: now
              }
            },
            { returnDocument: 'after' }
          );

        if (!claimedApplication) {
          continue;
        }

        // Send notification to all admins
        const emailResults = await Promise.allSettled(
          adminEmails.map((adminEmail) =>
            sendAdminDeadlineReminder({
              to: adminEmail,
              pharmacyName: application.pharmacyName,
              applicationId: application._id,
              responseDeadline: deadline,
              reminderType
            })
          )
        );

        const successfulEmails = emailResults.filter(
          (result) => result.status === 'fulfilled'
        ).length;

        if (successfulEmails === 0) {
          // Allow the scheduler to retry if every email failed
          await PharmacyApplication.updateOne(
            { _id: application._id },
            {
              $set: {
                [trackingField]: null
              }
            }
          );

          console.error(
            `Failed to send ${reminderType} notification for application ${application._id}`
          );

          continue;
        }

        console.log(
          `${reminderType} notification sent for application ${application._id}. Successful emails: ${successfulEmails}`
        );

      } catch (error) {
        console.error(
          `Deadline check failed for application ${application._id}:`,
          error.message
        );
      }
    }

  } catch (error) {
    console.error(
      'Application deadline scheduler error:',
      error.message
    );
  }
};

// Run every 5 minutes
const startApplicationDeadlineScheduler = () => {
  cron.schedule('*/5 * * * *', () => {
    checkApplicationDeadlines();
  });

  console.log('Pharmacy application deadline scheduler started.');

  // Run once when the server starts
  checkApplicationDeadlines();
};

module.exports = {
  startApplicationDeadlineScheduler,
  checkApplicationDeadlines
};
