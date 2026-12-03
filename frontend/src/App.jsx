import { useRef, useState } from 'react';
import AdminPage from './AdminPage.jsx';
import SignatureCanvas from './SignatureCanvas.jsx';
import './App.css';

function App() {
  const [page, setPage] = useState('student');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [course, setCourse] = useState('');
  const [notes, setNotes] = useState('');

  const [useCanvas, setUseCanvas] = useState(false);
  const [signatureFile, setSignatureFile] = useState(null);
  const [hasDrawn, setHasDrawn] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [savedStudent, setSavedStudent] = useState(null);
  const [generatedDoc, setGeneratedDoc] = useState(null);

  const fileInputRef = useRef(null);
  const canvasRef = useRef(null);

  function canvasToPngBlob() {
    return new Promise((resolve) => {
      canvasRef.current.toBlob((blob) => resolve(blob), 'image/png');
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // 1. Salvam studentul in baza de date
      const studentRes = await fetch('http://localhost:3000/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, course, notes }),
      });

      const student = await studentRes.json();
      if (!studentRes.ok) {
        throw new Error(student.message || 'Eroare la salvarea studentului.');
      }

      // 2. Generam documentul PDF
      const docRes = await fetch(
        `http://localhost:3000/documents/generate/${student.id}`,
        { method: 'POST' },
      );

      let doc = await docRes.json();
      if (!docRes.ok) {
        throw new Error(doc.message || 'Eroare la generarea PDF-ului.');
      }

      // 3. Pregatim semnatura (din fisier sau desenata pe canvas)
      let fileToUpload = null;
      if (useCanvas && hasDrawn && canvasRef.current) {
        fileToUpload = await canvasToPngBlob();
      } else if (!useCanvas && signatureFile) {
        fileToUpload = signatureFile;
      }

      if (fileToUpload) {
        const formData = new FormData();
        formData.append(
          'signature',
          fileToUpload,
          fileToUpload.name || 'signature.png',
        );

        const signRes = await fetch(
          `http://localhost:3000/documents/${doc.id}/signature`,
          { method: 'POST', body: formData },
        );

        const signedDoc = await signRes.json();
        if (!signRes.ok) {
          throw new Error(signedDoc.message || 'Eroare la incarcarea semnaturii.');
        }

        doc = signedDoc;
      }

      setSavedStudent(student);
      setGeneratedDoc(doc);

      setFullName('');
      setEmail('');
      setCourse('');
      setNotes('');
      setSignatureFile(null);
      setHasDrawn(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
    } catch (err) {
      setError(err.message || 'Nu s-a putut contacta serverul.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="container">
      <nav className="nav">
        <button
          type="button"
          className={page === 'student' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => setPage('student')}
        >
          Formular Student
        </button>
        <button
          type="button"
          className={page === 'admin' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => setPage('admin')}
        >
          Admin
        </button>
      </nav>

      {page === 'admin' ? (
        <AdminPage />
      ) : (
        <>
          <h1>Formular Student</h1>

          <form onSubmit={handleSubmit} className="form">
            <div className="field">
              <label htmlFor="fullName">Nume complet *</label>
              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ex: Popescu Ion"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="email">Email *</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Ex: ion@exemplu.ro"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="course">Curs *</label>
              <input
                id="course"
                type="text"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                placeholder="Ex: Dezvoltare Web"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="notes">Observatii (optional)</label>
              <textarea
                id="notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Mentiuni suplimentare..."
              />
            </div>

            <div className="field">
              <label>Semnatura (optional)</label>

              <div className="toggle-row">
                <span className={!useCanvas ? 'toggle-active' : ''}>
                  Incarca imagine
                </span>

                <label className="toggle-switch">
                  <input
                    type="checkbox"
                    checked={useCanvas}
                    onChange={(e) => {
                      setUseCanvas(e.target.checked);
                      setHasDrawn(false);
                      setSignatureFile(null);
                    }}
                  />
                  <span className="toggle-slider" />
                </label>

                <span className={useCanvas ? 'toggle-active' : ''}>
                  Deseneaza pe canvas
                </span>
              </div>

              {useCanvas ? (
                <SignatureCanvas
                  canvasRef={canvasRef}
                  onChangeDrawn={setHasDrawn}
                />
              ) : (
                <input
                  id="signature"
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg"
                  onChange={(e) => setSignatureFile(e.target.files[0] || null)}
                />
              )}
            </div>

            <button type="submit" disabled={isLoading}>
              {isLoading ? 'Se proceseaza...' : 'Trimite formularul'}
            </button>
          </form>

          {error && <p className="error">{error}</p>}

          {savedStudent && generatedDoc && (
            <div className="pdf-box">
              <h2>
                Document generat (ID: {generatedDoc.id}) -{' '}
                {generatedDoc.signaturePath ? 'Semnat' : 'Nesemnat'}
              </h2>
              <p>
                <strong>Student:</strong> {savedStudent.fullName} (
                {savedStudent.course})
              </p>

              <iframe
                title="Previzualizare PDF"
                src={`http://localhost:3000/documents/${generatedDoc.id}/pdf?t=${generatedDoc.id}-${generatedDoc.signaturePath ? '1' : '0'}`}
                className="pdf-frame"
              />

              <a
                href={`http://localhost:3000/documents/${generatedDoc.id}/pdf?download=true`}
                className="download-link"
              >
                Descarca PDF
              </a>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default App;
