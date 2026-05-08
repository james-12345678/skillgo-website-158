import { useState, useEffect, forwardRef, useImperativeHandle } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { apiFetch } from "@/lib/api";
import { Plus } from "lucide-react";

interface EducationFormData {
  educationLevel: string;
  startDate: string;
  endDate: string;
  school: string;
  fieldOfStudy: string;
}

interface EducationLevel {
  label: string;
  value: string;
}

const UserEducation = forwardRef((props, ref) => {
  const [showDialog, setShowDialog] = useState(false);
  const [educationLevels, setEducationLevels] = useState<EducationLevel[]>([]);
  const [loadingLevels, setLoadingLevels] = useState(true);
  const [formData, setFormData] = useState<EducationFormData>({
    educationLevel: "",
    startDate: "",
    endDate: "",
    school: "",
    fieldOfStudy: "",
  });

  useEffect(() => {
    fetchEducationLevels();
  }, []);

  const fetchEducationLevels = async () => {
    try {
      const response = await apiFetch("/api/users/education/levels");

      if (response.ok) {
        const data = await response.json();
        const levels = Array.isArray(data) ? data : data.data || [];
        setEducationLevels(levels);
      } else {
        console.error("[fetchEducationLevels] Error:", response.status, response.statusText);
      }
    } catch (error) {
      console.error("[fetchEducationLevels] Exception:", error);
    } finally {
      setLoadingLevels(false);
    }
  };

  useImperativeHandle(ref, () => ({
    triggerAdd: handleAddClick
  }));

  const handleAddClick = () => {
    setFormData({
      educationLevel: "",
      startDate: "",
      endDate: "",
      school: "",
      fieldOfStudy: "",
    });
    setShowDialog(true);
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      console.log("[handleSave] Auth token present:", !!token);
      if (token) {
        console.log("[handleSave] Token (first 20 chars):", token.substring(0, 20) + "...");
      }

      // Wrap formData in a 'dto' object with PascalCase field names as expected by the backend
      const payload = {
        dto: {
          educationLevel: formData.educationLevel,
          startDate: formData.startDate,
          endDate: formData.endDate,
          School: formData.school,
          FieldOfStudy: formData.fieldOfStudy,
        }
      };
      console.log("[handleSave] Sending payload:", payload);

      const response = await apiFetch("/api/users/education/add-education", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      console.log("[handleSave] Response status:", response.status);
      console.log("[handleSave] Response ok:", response.ok);
      console.log("[handleSave] Response headers:", response.headers);

      const data = await response.json().catch(() => ({}));
      console.log("[handleSave] Response data:", JSON.stringify(data, null, 2));

      if (response.ok) {
        console.log("[handleSave] Success");
        setShowDialog(false);
      } else {
        console.error("[handleSave] Error response:", JSON.stringify(data, null, 2));
      }
    } catch (error) {
      console.error("[handleSave] Exception:", error);
    }
  };

  return (
    <>
      <div className="text-center py-12 bg-slate-50/50 border-2 border-dashed border-slate-200 rounded-xl">
        <p className="text-slate-400 font-medium mb-4">No education records yet</p>
        <Button
          onClick={handleAddClick}
          className="bg-logo-blue hover:bg-logo-blue/90"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Your First Education
        </Button>
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Education</DialogTitle>
            <DialogDescription>
              Add a new education record
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="level">Education Level *</Label>
              <Select
                value={formData.educationLevel}
                onValueChange={(value) =>
                  setFormData({ ...formData, educationLevel: value })
                }
              >
                <SelectTrigger id="level">
                  <SelectValue placeholder="Select education level" />
                </SelectTrigger>
                <SelectContent>
                  {educationLevels.map((level) => (
                    <SelectItem key={level.value} value={level.value}>
                      {level.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="school">School/University *</Label>
              <Input
                id="school"
                placeholder="Enter school or university name"
                value={formData.school}
                onChange={(e) =>
                  setFormData({ ...formData, school: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="field">Field of Study *</Label>
              <Input
                id="field"
                placeholder="e.g., Computer Science"
                value={formData.fieldOfStudy}
                onChange={(e) =>
                  setFormData({ ...formData, fieldOfStudy: e.target.value })
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date *</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) =>
                    setFormData({ ...formData, startDate: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">End Date *</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={formData.endDate}
                  onChange={(e) =>
                    setFormData({ ...formData, endDate: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="flex gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowDialog(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                className="flex-1 bg-logo-blue hover:bg-logo-blue/90"
              >
                Add
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
});

export default UserEducation;
