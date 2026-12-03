import { useEffect, useState } from 'react';

function SignatureCanvas({ canvasRef, onChangeDrawn }) {
  const [isDrawing, setIsDrawing] = useState(false);

  function fillWhiteBackground() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  useEffect(() => {
    fillWhiteBackground();
  }, []);

  function getPoint(event) {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  function handlePointerDown(event) {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const point = getPoint(event);

    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(point.x, point.y);
    setIsDrawing(true);
  }

  function handlePointerMove(event) {
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const point = getPoint(event);

    ctx.lineTo(point.x, point.y);
    ctx.stroke();
    onChangeDrawn(true);
  }

  function handlePointerUp() {
    setIsDrawing(false);
  }

  function handleClear() {
    fillWhiteBackground();
    onChangeDrawn(false);
  }

  return (
    <div className="canvas-wrapper">
      <canvas
        ref={canvasRef}
        width={500}
        height={180}
        className="signature-canvas"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      />
      <button type="button" onClick={handleClear} className="clear-btn">
        Sterge semnatura
      </button>
    </div>
  );
}

export default SignatureCanvas;
