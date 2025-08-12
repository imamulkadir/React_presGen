import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download, Printer, FileText } from "lucide-react";
import { format } from "date-fns";
import { useReactToPrint } from "react-to-print";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { PatientData } from "./PrescriptionForm";
import { toast } from "@/hooks/use-toast";

const PrescriptionPreview = () => {
  const navigate = useNavigate();
  const prescriptionRef = useRef<HTMLDivElement>(null);
  const [patientData, setPatientData] = useState<PatientData | null>(null);

  useEffect(() => {
    const storedData = sessionStorage.getItem("patientData");
    if (storedData) {
      setPatientData(JSON.parse(storedData));
    } else {
      navigate("/");
    }
  }, [navigate]);

  const handlePrint = useReactToPrint({
    contentRef: prescriptionRef,
    documentTitle: `${patientData?.patientName}_${format(
      new Date(),
      "yyyy-MM-dd"
    )}`,
  });

  const handleDownloadPDF = async () => {
    if (!prescriptionRef.current || !patientData) return;

    try {
      const canvas = await html2canvas(prescriptionRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#ffffff",
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");

      const imgWidth = 210;
      const pageHeight = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;

      let position = 0;

      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(
        `Prescription_${patientData.patientName}_${format(
          new Date(),
          "yyyy-MM-dd"
        )}.pdf`
      );

      toast({
        title: "PDF Downloaded",
        description: "Prescription has been saved as PDF successfully.",
      });
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast({
        title: "Download Error",
        description: "Failed to generate PDF. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (!patientData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-semibold mb-2">No Prescription Data</h2>
          <p className="text-muted-foreground mb-4">
            Please fill out the prescription form first.
          </p>
          <Button onClick={() => navigate("/")} variant="outline">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Form
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-medical-light-blue via-background to-medical-light-blue">
      {/* Control Bar */}
      <div className="print-hidden bg-background border-b shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Button
              onClick={() => navigate("/")}
              variant="outline"
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Form
            </Button>

            <div className="flex items-center gap-3">
              <Button
                onClick={handlePrint}
                variant="outline"
                className="flex items-center gap-2"
              >
                <Printer className="h-4 w-4" />
                Print
              </Button>
              <Button
                onClick={handleDownloadPDF}
                className="flex items-center gap-2 bg-primary hover:bg-primary/90"
              >
                <Download className="h-4 w-4" />
                Download PDF
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Prescription Content */}
      <div className="container mx-auto px-4 py-8">
        <div
          ref={prescriptionRef}
          className="prescription-page bg-white max-w-4xl mx-auto shadow-2xl border rounded-lg overflow-hidden"
          style={{ maxHeight: "fit-content" }}
        >
          {/* Doctor & Center Info */}
          <div className="p-4 border-b-2 border-medical-blue ">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Doctor Info - Left */}
              <div className="lg:col-span-1">
                <h3 className="text-lg font-bold text-primary mb-1">
                  ডাঃ আল নাহিয়ান সৌরভ
                </h3>
                <div className="text-sm text-muted-foreground space-y-1">
                  <p>এমবিবিএস, এমসিজিপি</p>
                  <p>পিজিটি (মেডিসিন ও চর্ম)</p>
                  <p>সিসিডি (বারডেম), সিএমইউ (আল্ট্রা)</p>
                  <p>আর্মি মেডিকেল কলেজ ও হাসপাতাল, কুমিল্লা</p>
                  <p>বিএমডিসি রেজি নংঃ এ-১২০৬২২</p>
                </div>
              </div>

              {/* Visiting Hours - Center */}
              <div className="lg:col-span-1 text-center">
                <h4 className="text-md font-semibold text-primary mb-1">
                  Visiting Hours
                </h4>
                <div className="text-sm text-muted-foreground space-y-1">
                  <p>শনিবার থেকে বৃহস্পতিবার</p>
                  <p>সকাল ৯টা থেকে বিকাল ৫টা</p>
                </div>
                <h4 className="text-md font-semibold text-primary mt-2">
                  Specialties
                </h4>
                <div className="text-sm text-muted-foreground space-y-1">
                  <p>
                    মেডিসিন, বাত-ব্যাথা, উচ্চ রক্তচাপ, শ্বাসকষ্ট, ডায়াবেটিস,
                    চর্ম, নাক, কান ও গলা রোগ চিকিৎসক
                  </p>
                </div>
              </div>

              {/* Prescription Number & Date - Right */}
              <div className="lg:col-span-1 text-right">
                <div className="text-sm text-muted-foreground space-y-1">
                  <h3 className="text-lg font-bold text-primary mb-2">
                    DR. AL NAHIAN SOURAV
                  </h3>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p>MBBS (BUP), MCGP</p>
                    <p>PGT (MEDICINE & SKIN)</p>
                    <p>CCD (BIRDEM), CMU (ULTRA)</p>
                    <p>Army Medical College & Hospital, Cumilla</p>
                    <p>BMDC Reg No : A-120622</p>
                  </div>

                  {/* <p>
                    <strong>Prescription No:</strong>{" "}
                    {patientData.prescriptionNumber}
                  </p>
                  <p>
                    <strong>Date:</strong>{" "}
                    {format(patientData.date, "dd/MM/yyyy")}
                  </p>
                  {patientData.patientId && (
                    <p>
                      <strong>Patient ID:</strong> {patientData.patientId}
                    </p>
                  )} */}
                </div>
              </div>
            </div>
          </div>

          {/* Patient Information */}
          <div className="p-4 border-b border-gray-200">
            <h3 className="text-md font-bold text-primary mb-1">
              Patient Information
            </h3>
            <div className="text-sm flex flex-wrap items-center gap-6">
              <span>
                <strong>Name:</strong> {patientData.patientName}
              </span>
              <span>
                <strong>Age:</strong> {patientData.age} years
              </span>
              <span>
                <strong>Sex:</strong> {patientData.sex}
              </span>
              <span>
                <strong>Weight:</strong> {patientData.weight} kg
              </span>
              {patientData.contactNumber && (
                <span>
                  <strong>Contact:</strong> {patientData.contactNumber}
                </span>
              )}
              {patientData.address && (
                <span>
                  <strong>Address:</strong> {patientData.address}
                </span>
              )}
              <span>
                <strong>Date:</strong> {format(patientData.date, "dd/MM/yyyy")}
              </span>
            </div>
          </div>

          {/* Medical Information */}
          <div className="p-4 space-y-2">
            {/* Two Column Layout for Diagnosis/Tests and Medicine */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Left Column - Diagnosis and Tests */}
              <div className="space-y-2">
                {/* Diagnosis */}
                <div>
                  <h4 className="text-md font-bold text-primary mb-2">
                    Diagnosis:
                  </h4>
                  <div className="text-gray-700 text-sm whitespace-pre-wrap bg-gray-50 pt-0 pl-2 pb-2 rounded border-l-2 border-primary">
                    {patientData.diagnosis.split("\n").map((line, index) =>
                      line.trim() ? (
                        <div key={index}>
                          {index + 1}. {line.trim()}
                        </div>
                      ) : (
                        <br key={index} />
                      )
                    )}
                  </div>
                </div>

                {/* Tests */}
                {patientData.testList && (
                  <div>
                    <h4 className="text-md font-bold text-primary mb-2">
                      Tests & Investigations:
                    </h4>
                    <div className="text-gray-700 text-sm whitespace-pre-wrap bg-gray-50 pt-0 pl-2 pb-2 rounded border-l-2 border-medical-blue">
                      {patientData.testList.split("\n").map((line, index) =>
                        line.trim() ? (
                          <div key={index}>
                            {index + 1}. {line.trim()}
                          </div>
                        ) : (
                          <br key={index} />
                        )
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column - Medicine */}
              {patientData.dosage && (
                <div className="min-h-[650px]">
                  <h4 className="text-md font-bold text-primary mb-2">
                    <span className="">&#8478;</span>
                  </h4>
                  <div className="text-gray-700 text-sm whitespace-pre-wrap bg-gray-50 pt-0 pl-2 pb-2 rounded border-l-2 border-accent">
                    {patientData.dosage.split("\n").map((line, index) =>
                      line.trim() ? (
                        <div key={index}>
                          {index + 1}. {line.trim()}
                        </div>
                      ) : (
                        <br key={index} />
                      )
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Advice - Full Width Bottom */}
            {patientData.advice && (
              <div>
                <h4 className="text-md font-bold text-primary mb-2">
                  Advice & Instructions:
                </h4>
                <div className="text-gray-700 text-sm whitespace-pre-wrap bg-gray-50 pt-0 pl-2 pb-2 rounded border-l-2 border-destructive">
                  {patientData.advice.split("\n").map((line, index) =>
                    line.trim() ? (
                      <div key={index}>
                        {index + 1}. {line.trim()}
                      </div>
                    ) : (
                      <br key={index} />
                    )
                  )}
                </div>
              </div>
            )}
          </div>

          <p className="text-sm text-right p-2">
            * পরবর্তী সাক্ষাৎ ______ দিন পর, আসার সময় ব্যবস্থাপত্র সঙ্গে আনবেন।
          </p>

          {/* Header */}
          <div className="prescription-header bg-gradient-to-r from-primary to-accent text-primary-foreground p-3">
            <div className="text-center">
              <h1 className="text-3xl font-bold mb-1">লাইট হাউজ হসপিটাল</h1>
              <h2 className="text-2xl font-semibold mb-1">
                Light House Hospital
              </h2>
              <div className="text-sm opacity-95">
                শাহজাদী ভিলা, মাস্টার পাড়া, খাসেরহাট | চরবাটা, সুবর্ণচর,
                নোয়াখালী | যোগাযোগ: ০১৮২৩০০৭০৭১, ০১৭৩৩৬২৭০০২, ০১৮৩৯৯৪২৪৫৭
              </div>
            </div>
          </div>

          {/* Footer */}
          {/* <div className="mt-12 p-6 border-t-2 border-medical-blue">
            <div className="flex justify-between items-end">
              <div className="text-sm text-muted-foreground">
                <p className="font-medium">Healthcare Diagnostic Center</p>
                <p>123 Medical Street, Dhaka 1000</p>
                <p>Phone: +880-1XXX-XXXXXX</p>
                <p>Email: info@healthcare.com</p>
              </div>
              <div className="text-center">
                <div className="h-16 border-b border-gray-400 w-48 mb-2"></div>
                <p className="text-sm text-muted-foreground">
                  Doctor's Signature
                </p>
              </div>
            </div>
          </div> */}
          {/* Footer End */}
        </div>
      </div>
    </div>
  );
};

export default PrescriptionPreview;
