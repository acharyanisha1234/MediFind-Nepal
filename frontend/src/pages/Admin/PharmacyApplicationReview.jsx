
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

function PharmacyApplicationReview() {
  const { applicationId } = useParams();
  const navigate = useNavigate();

  const [application, setApplication] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [rejectionReason, setRejectionReason] = useState('');

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const token = localStorage.getItem('token');

  // Load pharmacy application details and documents
  useEffect(() => {
    const fetchApplication = async () => {
      try {
        setLoading(true);
        setError('');

        if (!token) {
          navigate('/login', { replace: true });
          return;
        }

        if (!API_BASE_URL) {
          throw new Error('API base URL is not configured.');
        }

        // Fetch first page of pharmacy applications
        const firstResponse = await fetch(
          `${API_BASE_URL}/admin/pharmacies?limit=50&page=1`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const firstResult = await firstResponse.json();

        if (!firstResponse.ok) {
          throw new Error(
            firstResult.message || 'Unable to retrieve applications.'
          );
        }

        let foundApplication = firstResult.data?.find(
          (item) => String(item.id) === applicationId
        );

        const totalPages = Number(
          firstResult.pagination?.totalPages || 1
        );

        // Search remaining pages if application is not found
        for (
          let page = 2;
          !foundApplication && page <= totalPages;
          page++
        ) {
          const response = await fetch(
            `${API_BASE_URL}/admin/pharmacies?limit=50&page=${page}`,
            {
              headers: {
                Authorization: `Bearer ${token}`
              }
            }
          );

          const result = await response.json();

          if (!response.ok) {
            throw new Error(
              result.message || 'Unable to retrieve applications.'
            );
          }

          foundApplication = result.data?.find(
            (item) => String(item.id) === applicationId
          );
        }

        if (!foundApplication) {
          throw new Error('Pharmacy application not found.');
        }

        setApplication(foundApplication);

        // Fetch secure pharmacy document URLs
        const documentResponse = await fetch(
          `${API_BASE_URL}/admin/pharmacies/${applicationId}/documents`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const documentResult = await documentResponse.json();

        if (!documentResponse.ok) {
          throw new Error(
            documentResult.message || 'Unable to load pharmacy documents.'
          );
        }

        setDocuments(documentResult.data?.documents || []);

      } catch (err) {
        setError(err.message || 'Something went wrong.');
      } finally {
        setLoading(false);
      }
    };

    fetchApplication();
  }, [applicationId, token, navigate]);

  // Approve pharmacy application
  const handleApprove = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to approve this pharmacy application?'
    );

    if (!confirmed) return;

    try {
      setProcessing(true);
      setError('');
      setSuccess('');

      const response = await fetch(
        `${API_BASE_URL}/admin/pharmacies/${applicationId}/approve`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || 'Failed to approve application.'
        );
      }

      setApplication((previous) => ({
        ...previous,
        status: 'approved'
      }));

      setSuccess(
        result.message || 'Pharmacy application approved successfully.'
      );

    } catch (err) {
      setError(err.message || 'Approval failed.');
    } finally {
      setProcessing(false);
    }
  };

  // Reject pharmacy application
  const handleReject = async () => {
    const reason = rejectionReason.trim();

    if (!reason) {
      setError('Please provide a rejection reason.');
      return;
    }

    if (reason.length > 500) {
      setError('Rejection reason cannot exceed 500 characters.');
      return;
    }

    const confirmed = window.confirm(
      'Are you sure you want to reject this pharmacy application?'
    );

    if (!confirmed) return;

    try {
      setProcessing(true);
      setError('');
      setSuccess('');

      const response = await fetch(
        `${API_BASE_URL}/admin/pharmacies/${applicationId}/reject`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            rejectionReason: reason
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || 'Failed to reject application.'
        );
      }

      setApplication((previous) => ({
        ...previous,
        status: 'rejected',
        rejectionReason: reason
      }));

      setSuccess(
        result.message || 'Pharmacy application rejected successfully.'
      );

    } catch (err) {
      setError(err.message || 'Rejection failed.');
    } finally {
      setProcessing(false);
    }
  };

  // Document type labels
  const getDocumentLabel = (type) => {
    const labels = {
      pharmacy_license: 'Pharmacy Licence',
      pharmacist_certificate: 'Pharmacist Certificate',
      owner_identity: 'Owner Identity Document'
    };

    return labels[type] || type;
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-gray-600">
          Loading pharmacy application...
        </p>
      </div>
    );
  }

  // Application not found
  if (!application) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-6">
        <p className="text-red-600 mb-4">
          {error || 'Application not found.'}
        </p>

        <button
          onClick={() => navigate('/admin-dashboard')}
          className="bg-teal-700 text-white px-5 py-2 rounded-lg hover:bg-teal-800"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  const canReview = ['pending', 'under_review'].includes(
    application.status
  );

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">
      <div className="max-w-4xl mx-auto">

        {/* Page Header */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Pharmacy Application Review
            </h1>

            <p className="text-gray-500 mt-1">
              Review pharmacy information and submitted documents.
            </p>
          </div>

          <button
            onClick={() => navigate('/admin-dashboard')}
            className="border border-gray-300 bg-white px-4 py-2 rounded-lg hover:bg-gray-50"
          >
            Back to Dashboard
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-5">
            {error}
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="bg-green-100 text-green-700 p-4 rounded-lg mb-5">
            {success}
          </div>
        )}

        {/* Application Information */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">

          <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
            <h2 className="text-lg font-semibold text-gray-800">
              Application Information
            </h2>

            <span
              className={`px-3 py-1 rounded-full text-sm font-medium ${
                application.status === 'approved'
                  ? 'bg-green-100 text-green-700'
                  : application.status === 'rejected'
                  ? 'bg-red-100 text-red-700'
                  : 'bg-yellow-100 text-yellow-700'
              }`}
            >
              {application.status.replace('_', ' ').toUpperCase()}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            <div>
              <p className="text-sm text-gray-500">Pharmacy Name</p>
              <p className="font-medium text-gray-800">
                {application.pharmacyName || 'N/A'}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Owner Name</p>
              <p className="font-medium text-gray-800">
                {application.ownerName || 'N/A'}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Email</p>
              <p className="font-medium text-gray-800 break-all">
                {application.email || 'N/A'}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Phone</p>
              <p className="font-medium text-gray-800">
                {application.phone || 'N/A'}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Address</p>
              <p className="font-medium text-gray-800">
                {application.address || 'N/A'}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Registration Number
              </p>
              <p className="font-medium text-gray-800">
                {application.registrationNumber || 'N/A'}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Application ID</p>
              <p className="font-medium text-gray-800 break-all">
                {application.id || application._id || applicationId}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Submitted At</p>
              <p className="font-medium text-gray-800">
                {application.submittedAt
                  ? new Date(application.submittedAt).toLocaleString()
                  : 'N/A'}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Response Deadline</p>
              <p className="font-medium text-gray-800">
                {application.responseDeadline
                  ? new Date(application.responseDeadline).toLocaleString()
                  : 'N/A'}
              </p>
            </div>

          </div>
        </div>

        {/* Submitted Documents */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">

          <h2 className="text-lg font-semibold text-gray-800 mb-5">
            Submitted Documents
          </h2>

          {documents.length === 0 ? (
            <p className="text-gray-500">
              No documents available.
            </p>
          ) : (
            <div className="space-y-4">
              {documents.map((document, index) => (
                <div
                  key={`${document.documentType}-${index}`}
                  className="flex flex-wrap justify-between items-center gap-3 border border-gray-200 rounded-lg p-4"
                >
                  <div>
                    <p className="font-medium text-gray-800">
                      {getDocumentLabel(document.documentType)}
                    </p>

                    <p className="text-sm text-gray-500">
                      {document.originalName || 'Document'}
                    </p>
                  </div>

                  {document.url ? (
                    <a
                      href={document.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-teal-700 font-medium hover:underline"
                    >
                      View Document
                    </a>
                  ) : (
                    <span className="text-sm text-gray-400">
                      Document URL unavailable
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Rejection Information */}
        {application.status === 'rejected' && (
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <h2 className="font-semibold text-gray-800 mb-2">
              Rejection Reason
            </h2>

            <p className="text-gray-600">
              {application.rejectionReason || 'No reason provided.'}
            </p>
          </div>
        )}

        {/* Application Decision */}
        {canReview && (
          <div className="bg-white rounded-xl shadow-sm p-6">

            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Application Decision
            </h2>

            {/* Rejection Reason Input */}
            <div className="mb-5">
              <label
                htmlFor="rejectionReason"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Rejection Reason (required only when rejecting)
              </label>

              <textarea
                id="rejectionReason"
                value={rejectionReason}
                onChange={(event) => setRejectionReason(event.target.value)}
                maxLength={500}
                rows={4}
                placeholder="Explain why this pharmacy application is being rejected..."
                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />

              <p className="text-xs text-gray-500 text-right mt-1">
                {rejectionReason.length}/500 characters
              </p>
            </div>

            {/* Decision Buttons */}
            <div className="flex flex-wrap gap-3">

              <button
                onClick={handleApprove}
                disabled={processing}
                className="bg-green-700 text-white px-6 py-3 rounded-lg hover:bg-green-800 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {processing ? 'Processing...' : 'Approve Application'}
              </button>

              <button
                onClick={handleReject}
                disabled={processing}
                className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {processing ? 'Processing...' : 'Reject Application'}
              </button>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default PharmacyApplicationReview;
