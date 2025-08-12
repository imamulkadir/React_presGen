import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon, FileText, User, Stethoscope } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";

export interface PatientData {
  patientName: string;
  date: Date;
  age: number;
  sex: string;
  weight: number;
  dosage: string;
  diagnosis: string;
  testList: string;
  advice: string;
  patientId?: string;
  contactNumber?: string;
  address?: string;
  prescriptionNumber: string;
}

const PrescriptionForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<PatientData>({
    patientName: "",
    date: new Date(),
    age: 0,
    sex: "",
    weight: 0,
    dosage: "",
    diagnosis: "",
    testList: "",
    advice: "",
    patientId: "",
    contactNumber: "",
    address: "",
    prescriptionNumber: `RX${Date.now().toString().slice(-6)}`,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (
      !formData.patientName ||
      !formData.age ||
      !formData.sex ||
      !formData.weight ||
      !formData.diagnosis
    ) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    // Store data in sessionStorage and navigate
    sessionStorage.setItem("patientData", JSON.stringify(formData));
    navigate("/prescription");
  };

  const updateFormData = (field: keyof PatientData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-medical-light-blue via-background to-medical-light-blue">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-primary rounded-full">
              <Stethoscope className="h-8 w-8 text-primary-foreground" />
            </div>
            <h1 className="leading-[1.2] text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent ">
              Medical Prescription System
            </h1>
          </div>
          <p className="text-lg text-muted-foreground">
            Create professional medical prescriptions
          </p>
        </div>

        {/* Form */}
        <div className="max-w-4xl mx-auto">
          <div className="bg-card rounded-xl shadow-lg border p-8">
            <div className="flex items-center gap-3 mb-6">
              <FileText className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-semibold">Patient Information</h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Patient Details Section */}
              <div className="prescription-section">
                <div className="flex items-center gap-2 mb-4">
                  <User className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-medium">Patient Details</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="patientName" className="prescription-label">
                      Patient Name *
                    </Label>
                    <Input
                      id="patientName"
                      value={formData.patientName}
                      onChange={(e) =>
                        updateFormData("patientName", e.target.value)
                      }
                      placeholder="Enter patient name"
                      className="medical-input"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="prescription-label">Date *</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !formData.date && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {formData.date ? (
                            format(formData.date, "PPP")
                          ) : (
                            <span>Pick a date</span>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={formData.date}
                          onSelect={(date) =>
                            date && updateFormData("date", date)
                          }
                          initialFocus
                          className="p-3 pointer-events-auto"
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="age" className="prescription-label">
                      Age *
                    </Label>
                    <Input
                      id="age"
                      type="number"
                      value={formData.age || ""}
                      onChange={(e) =>
                        updateFormData("age", parseInt(e.target.value) || 0)
                      }
                      placeholder="Enter age"
                      className="medical-input"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="prescription-label">Sex *</Label>
                    <Select
                      value={formData.sex}
                      onValueChange={(value) => updateFormData("sex", value)}
                    >
                      <SelectTrigger className="medical-input">
                        <SelectValue placeholder="Select sex" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="weight" className="prescription-label">
                      Weight (kg) *
                    </Label>
                    <Input
                      id="weight"
                      type="number"
                      step="0.1"
                      value={formData.weight || ""}
                      onChange={(e) =>
                        updateFormData(
                          "weight",
                          parseFloat(e.target.value) || 0
                        )
                      }
                      placeholder="Enter weight"
                      className="medical-input"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="patientId" className="prescription-label">
                      Patient ID
                    </Label>
                    <Input
                      id="patientId"
                      value={formData.patientId}
                      onChange={(e) =>
                        updateFormData("patientId", e.target.value)
                      }
                      placeholder="Patient ID (optional)"
                      className="medical-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div className="space-y-2">
                    <Label
                      htmlFor="contactNumber"
                      className="prescription-label"
                    >
                      Contact Number
                    </Label>
                    <Input
                      id="contactNumber"
                      value={formData.contactNumber}
                      onChange={(e) =>
                        updateFormData("contactNumber", e.target.value)
                      }
                      placeholder="Phone number (optional)"
                      className="medical-input"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address" className="prescription-label">
                      Address
                    </Label>
                    <Input
                      id="address"
                      value={formData.address}
                      onChange={(e) =>
                        updateFormData("address", e.target.value)
                      }
                      placeholder="Patient address (optional)"
                      className="medical-input"
                    />
                  </div>
                </div>
              </div>

              {/* Medical Information Section */}
              <div className="prescription-section">
                <h3 className="text-lg font-medium mb-4">
                  Medical Information
                </h3>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="diagnosis" className="prescription-label">
                      Diagnosis *
                    </Label>
                    <Textarea
                      id="diagnosis"
                      value={formData.diagnosis}
                      onChange={(e) =>
                        updateFormData("diagnosis", e.target.value)
                      }
                      placeholder="Enter diagnosis details"
                      className="medical-input min-h-[100px]"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="dosage" className="prescription-label">
                      Medicine & Dosage
                    </Label>
                    <Textarea
                      id="dosage"
                      value={formData.dosage}
                      onChange={(e) => updateFormData("dosage", e.target.value)}
                      placeholder="Enter medicine names and dosage instructions"
                      className="medical-input min-h-[120px]"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="testList" className="prescription-label">
                      Tests & Investigations
                    </Label>
                    <Textarea
                      id="testList"
                      value={formData.testList}
                      onChange={(e) =>
                        updateFormData("testList", e.target.value)
                      }
                      placeholder="List any required tests or investigations"
                      className="medical-input min-h-[80px]"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="advice" className="prescription-label">
                      Advice & Instructions
                    </Label>
                    <Textarea
                      id="advice"
                      value={formData.advice}
                      onChange={(e) => updateFormData("advice", e.target.value)}
                      placeholder="Enter medical advice and patient instructions"
                      className="medical-input min-h-[100px]"
                    />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex justify-center pt-6">
                <Button
                  type="submit"
                  size="lg"
                  className="bg-primary hover:bg-primary/90 text-primary-foreground px-12 py-3 text-lg font-medium"
                >
                  Generate Prescription
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrescriptionForm;
