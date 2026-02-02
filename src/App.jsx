import { useState } from 'react';
import { jsPDF } from 'jspdf';

export default function App() {
  const [images, setImages] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleFilesChange = async (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    const readers = files.map(
      (file) =>
        new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            resolve({
              name: file.name,
              dataUrl: reader.result,
            });
          };
          reader.onerror = reject;
          reader.readAsDataURL(file);
        })
    );

    const newImages = await Promise.all(readers);
    setImages((prev) => [...prev, ...newImages]);
  };

  const generatePdf = async () => {
    if (!images.length) {
      alert('you did not choose any img yet');
      return;
    }

    setIsGenerating(true);

    try {
      // للسماح للرسم قبل العمل الثقيل
      await new Promise((resolve) => setTimeout(resolve, 30));

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: 'a4',
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      images.forEach((img, index) => {
        const imgType = img.dataUrl.includes('image/png') ? 'PNG' : 'JPEG';

        const imgProps = pdf.getImageProperties(img.dataUrl);
        const imgWidth = imgProps.width;
        const imgHeight = imgProps.height;

        const ratio = Math.min(pageWidth / imgWidth, pageHeight / imgHeight);

        const finalWidth = imgWidth * ratio;
        const finalHeight = imgHeight * ratio;

        const x = (pageWidth - finalWidth) / 2;
        const y = (pageHeight - finalHeight) / 2;

        if (index > 0) {
          pdf.addPage();
        }

        pdf.addImage(
          img.dataUrl,
          imgType,
          x,
          y,
          finalWidth,
          finalHeight
        );
      });

      pdf.save('images.pdf');
    } catch (error) {
      console.error(error);
      alert('حدث خطأ أثناء إنشاء ملف الـ PDF');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <>
      {/* Overlay لعجلة التحميل */}
      {isGenerating && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.25)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
          }}
        >
          <div className="spinner" />
          <p
            style={{
              color: '#fff',
              marginTop: '12px',
              fontWeight: 'bold',
            }}
          >
            جارٍ إنشاء ملف الـ PDF...
          </p>
        </div>
      )}

      {/* خلفية كاملة + توسيط المحتوى */}
      <div
        style={{
          minHeight: '100vh',
          backgroundColor: '#F5F9FE',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
          boxSizing: 'border-box',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        {/* الكارد الرئيسي */}
        <div
          style={{
            width: '100%',
            maxWidth: '600px',
            backgroundColor: '#ffffff',
            borderRadius: '24px',
            padding: '32px 24px',
            boxShadow: '0 18px 40px rgba(113, 50, 255, 0.15)',
            textAlign: 'center',
            fontWeight: 'bold',
          }}
        >
          <h1
            style={{
              fontSize: '1.8rem',
              marginBottom: '1.2rem',
              color: '#1f2933',
            }}
          >
            Turn Images into PDF
          </h1>

          <p
            style={{
              marginBottom: '1.5rem',
              color: '#4b5563',
              fontSize: '0.95rem',
            }}
          >
            اختر صورك، ثم حوّلها إلى ملف PDF واحد قابل للتنزيل.
          </p>

          {/* اختيار الملفات */}
          <div
            style={{
              marginBottom: '1.5rem',
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <label
              htmlFor="file-input"
              style={{
                padding: '10px 20px',
                borderRadius: '999px',
                border: '2px dashed #c4c6d5',
                cursor: 'pointer',
                color: '#4b5563',
                fontSize: '0.9rem',
              }}
            >
              اختر الصور من جهازك
            </label>
            <input
              id="file-input"
              type="file"
              accept="image/*"
              multiple
              onChange={handleFilesChange}
              style={{ display: 'none' }}
            />
          </div>

          {/* زر إنشاء وتحميل PDF */}
          <button
            onClick={generatePdf}
            disabled={isGenerating}
            className="primary-button"
          >
            {isGenerating ? 'Generating PDF...' : 'Download the PDF'}
          </button>

          {/* قائمة الصور المختارة */}
          <div style={{ marginTop: '2rem' }}>
            <h2
              style={{
                fontSize: '1.1rem',
                marginBottom: '0.5rem',
                color: '#1f2933',
              }}
            >
              Selected images
            </h2>
            {images.length === 0 && (
              <p
                style={{
                  color: '#6b7280',
                  fontSize: '0.9rem',
                  marginTop: '0.4rem',
                }}
              >
                لا توجد صور مختارة بعد.
              </p>
            )}

            <div
              style={{
                marginTop: '1rem',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '12px',
                justifyContent: 'center',
              }}
            >
              {images.map((img) => (
                <div
                  key={img.name + img.dataUrl}
                  style={{
                    border: '1px solid #e5e7eb',
                    padding: '8px',
                    borderRadius: '16px',
                    backgroundColor: '#f9fafb',
                    textAlign: 'center',
                    width: '150px',
                  }}
                >
                  <img
                    src={img.dataUrl}
                    alt={img.name}
                    style={{
                      maxWidth: '100%',
                      maxHeight: '120px',
                      borderRadius: '12px',
                      objectFit: 'cover',
                    }}
                  />
                  <div
                    style={{
                      fontSize: '0.75rem',
                      marginTop: '6px',
                      wordBreak: 'break-all',
                      color: '#4b5563',
                    }}
                  >
                    {img.name}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}