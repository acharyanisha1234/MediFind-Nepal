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

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold">
          Pharmacy Application Review
        </h1>
        
      </div>
    </div>
  );
}
useEffect(() => {
  const fetchApplication = async () => {
    try {
      setLoading(true);
      setError('');

      if (!token) {
        navigate('/login', { replace: true });
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/admin/pharmacies?limit=50&page=1`,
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

      const foundApplication = result.data?.find(
        (item) => String(item.id) === applicationId
      );

      if (!foundApplication) {
        throw new Error('Pharmacy application not found.');
      }

      setApplication(foundApplication);

    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  fetchApplication();
}, [applicationId, token, navigate]);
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
export default PharmacyApplicationReview;