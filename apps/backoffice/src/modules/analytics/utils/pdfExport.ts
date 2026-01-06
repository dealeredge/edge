import { format } from "date-fns";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

interface ExportOptions {
  filename?: string;
  startDate?: string;
  endDate?: string;
  orientation?: "portrait" | "landscape";
}

export const exportToPDF = async (
  elementId: string,
  options: ExportOptions = {}
) => {
  try {
    const {
      filename = `analytics-report-${format(new Date(), "yyyy-MM-dd")}.pdf`,
      startDate,
      endDate,
      orientation = "landscape",
    } = options;

    const element = document.getElementById(elementId);
    if (!element) {
      throw new Error(`Element with ID "${elementId}" not found`);
    }

    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: "#ffffff",
      scrollX: 0,
      scrollY: 0,
      width: element.scrollWidth,
      height: element.scrollHeight,
    });

    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF({
      orientation,
      unit: "mm",
      format: "a4",
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();

    const imgWidth = canvas.width;
    const imgHeight = canvas.height;

    const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
    const scaledWidth = imgWidth * ratio;
    const scaledHeight = imgHeight * ratio;

    const x = (pdfWidth - scaledWidth) / 2;
    const y = (pdfHeight - scaledHeight) / 2;

    pdf.addImage(imgData, "PNG", x, y, scaledWidth, scaledHeight);

    if (startDate && endDate) {
      pdf.setFontSize(10);
      pdf.setTextColor(100);
      pdf.text(
        `Report Period: ${format(new Date(startDate), "MM/dd/yyyy")} - ${format(new Date(endDate), "MM/dd/yyyy")}`,
        10,
        10
      );
    }

    pdf.setFontSize(8);
    pdf.setTextColor(150);
    pdf.text(
      `Generated on ${format(new Date(), "MM/dd/yyyy HH:mm")}`,
      pdfWidth - 60,
      pdfHeight - 10
    );

    pdf.save(filename);

    return { success: true, filename };
  } catch (error) {
    console.error("Error exporting PDF:", error);
    throw new Error(
      `Failed to export PDF: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
};

export const downloadChartAsPDF = async (
  chartContainerId: string,
  chartTitle: string,
  options: ExportOptions = {}
) => {
  const filename =
    options.filename ||
    `${chartTitle.toLowerCase().replace(/\s+/g, "-")}-chart-${format(new Date(), "yyyy-MM-dd")}.pdf`;

  return exportToPDF(chartContainerId, {
    ...options,
    filename,
    orientation: "portrait",
  });
};
