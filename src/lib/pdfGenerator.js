async function handleDownloadPDF() {
  setIsDownloading(true);

  try {
    // Pequeña espera opcional para mostrar el spinner
    await new Promise(res => setTimeout(res, 800));

    // Crea un enlace temporal
    const link = document.createElement("a");

    // Archivo que pusiste en public/
    // EJEMPLO: public/reporte-ejemplo.pdf
    link.href = "/Resumen Mensual Reclamos.pdf";

    // Nombre sugerido al descargar
    link.download = "Reporte_Estadistico.pdf";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

  } catch (error) {
    console.error("Error al descargar PDF:", error);
    alert("Error al descargar el PDF.");
  } finally {
    setIsDownloading(false);
  }
}
