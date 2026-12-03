import { useEffect, useState } from 'react';

function AdminPage() {
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadSignedDocuments() {
    setError('');
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:3000/documents/signed');
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Eroare la incarcarea documentelor.');
      }

      setDocuments(result);
    } catch (err) {
      setError(err.message || 'Nu s-a putut contacta serverul.');
    } finally {
      setIsLoading(false);
    }
  }


  async function deleteDocument(doc) {
  if (!window.confirm(`Sigur vrei sa stergi documentul #${doc.id}?`)) return;

  try {
    const response = await fetch(`http://localhost:3000/documents/${doc.id}`, {
      method: 'DELETE',
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Eroare la stergerea documentului.');
    }

    setDocuments((current) => current.filter((item) => item.id !== doc.id));
  } catch (err) {
    setError(err.message || 'Nu s-a putut sterge documentul.');
  }
}

  useEffect(() => {
    loadSignedDocuments();
  }, []);

  return (
    <div>
      <div className="admin-header">
        <h1>Admin - Documente Semnate</h1>
        <button type="button" onClick={loadSignedDocuments} disabled={isLoading}>
          Reincarca lista
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {isLoading ? (
        <p>Se incarca documentele...</p>
      ) : documents.length === 0 ? (
        <p>Nu exista documente semnate inca.</p>
      ) : (
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Student</th>
                <th>Curs</th>
                <th>Data generarii</th>
                <th>Semnatura</th>
                <th>Actiuni</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((doc) => (
                <tr key={doc.id}>
                  <td>{doc.id}</td>
                  <td>
                    <div><strong>{doc.student?.fullName || '-'}</strong></div>
                    <div className="small-text">{doc.student?.email || ''}</div>
                  </td>
                  <td>{doc.student?.course || '-'}</td>
                  <td>{new Date(doc.createdAt).toLocaleString('ro-RO')}</td>
                  <td>
                    <img
                      src={`http://localhost:3000/documents/${doc.id}/signature`}
                      alt="Semnatura"
                      className="signature-thumb"
                    />
                  </td>
                  <td>
                    <div className="actions">
                      <a
                        href={`http://localhost:3000/documents/${doc.id}/pdf`}
                        target="_blank"
                        rel="noreferrer"
                        className="action-btn view-btn"
                      >
                        Vezi PDF
                      </a>
                      <a
                        href={`http://localhost:3000/documents/${doc.id}/pdf?download=true`}
                        className="action-btn download-btn"
                      >
                        Descarca
                      </a>
                      <button
                        type="button"
                        className="action-btn"
                        onClick={() => deleteDocument(doc)}
                      >
                        Sterge
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminPage;
