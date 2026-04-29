// src/features/visits/pages/VisitDetailPage.tsx
import { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Tabs,
  Tab,
  Stack,
  TextField,
  Button,
} from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams, Navigate } from 'react-router-dom';
import type {
  Visit
} from '../api/visitsApi';
import {
  getVisit,
  updateVisit,
  updateVitals,
} from '../api/visitsApi';
import { PageContainer } from '../../../components/common/PageContainer';
import { VisitDiagnosesTab } from '../components/VisitDiagnosesTab';
import { VisitProceduresTab } from '../components/VisitProceduresTab';
import { VisitPrescriptionTab } from '../components/VisitPrescriptionTab';
import { useAuth } from '../../auth/AuthContext';
import { ROLES } from '../../../constants/roles';

function a11yProps(index: number) {
  return {
    id: `visit-tab-${index}`,
    'aria-controls': `visit-tabpanel-${index}`,
  };
}

export const VisitDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const visitId = Number(id);
  const { hasRole } = useAuth();
  const queryClient = useQueryClient();

  const [tab, setTab] = useState(0);

  if (!visitId || Number.isNaN(visitId)) {
    return <Navigate to="/appointments" replace />;
  }

  const { data: visit, isLoading } = useQuery<Visit>({
    queryKey: ['visit', visitId],
    queryFn: () => getVisit(visitId),
  });

  const [notesForm, setNotesForm] = useState({
    chiefComplaint: '',
    historyOfPresentIllness: '',
    pastMedicalHistory: '',
    medicationsHistory: '',
    allergies: '',
    physicalExamination: '',
    assessment: '',
    plan: '',
  });

  const [vitalsForm, setVitalsForm] = useState({
    heightCm: '',
    weightKg: '',
    temperatureC: '',
    pulseRate: '',
    respiratoryRate: '',
    bloodPressureSystolic: '',
    bloodPressureDiastolic: '',
    oxygenSaturation: '',
    notes: '',
  });

  const canEdit = hasRole(ROLES.Doctor);

  // Initialize forms when visit loads
  if (visit && notesForm.chiefComplaint === '' && !isLoading) {
    setTimeout(() => {
      setNotesForm({
        chiefComplaint: visit.chiefComplaint ?? '',
        historyOfPresentIllness: visit.historyOfPresentIllness ?? '',
        pastMedicalHistory: visit.pastMedicalHistory ?? '',
        medicationsHistory: visit.medicationsHistory ?? '',
        allergies: visit.allergies ?? '',
        physicalExamination: visit.physicalExamination ?? '',
        assessment: visit.assessment ?? '',
        plan: visit.plan ?? '',
      });

      setVitalsForm({
        heightCm: visit.heightCm?.toString() ?? '',
        weightKg: visit.weightKg?.toString() ?? '',
        temperatureC: visit.temperatureC?.toString() ?? '',
        pulseRate: visit.pulseRate?.toString() ?? '',
        respiratoryRate: visit.respiratoryRate?.toString() ?? '',
        bloodPressureSystolic:
          visit.bloodPressureSystolic?.toString() ?? '',
        bloodPressureDiastolic:
          visit.bloodPressureDiastolic?.toString() ?? '',
        oxygenSaturation: visit.oxygenSaturation?.toString() ?? '',
        notes: visit.vitalsNotes ?? '',
      });
    }, 0);
  }

  const updateVisitMutation = useMutation({
    mutationFn: () =>
      updateVisit(visitId, {
        ...notesForm,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['visit', visitId] });
    },
  });

  const updateVitalsMutation = useMutation({
    mutationFn: () =>
      updateVitals(visitId, {
        heightCm: vitalsForm.heightCm ? Number(vitalsForm.heightCm) : undefined,
        weightKg: vitalsForm.weightKg ? Number(vitalsForm.weightKg) : undefined,
        temperatureC: vitalsForm.temperatureC
          ? Number(vitalsForm.temperatureC)
          : undefined,
        pulseRate: vitalsForm.pulseRate
          ? Number(vitalsForm.pulseRate)
          : undefined,
        respiratoryRate: vitalsForm.respiratoryRate
          ? Number(vitalsForm.respiratoryRate)
          : undefined,
        bloodPressureSystolic: vitalsForm.bloodPressureSystolic
          ? Number(vitalsForm.bloodPressureSystolic)
          : undefined,
        bloodPressureDiastolic: vitalsForm.bloodPressureDiastolic
          ? Number(vitalsForm.bloodPressureDiastolic)
          : undefined,
        oxygenSaturation: vitalsForm.oxygenSaturation
          ? Number(vitalsForm.oxygenSaturation)
          : undefined,
        notes: vitalsForm.notes || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['visit', visitId] });
    },
  });

  const handleNotesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNotesForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleVitalsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setVitalsForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  if (isLoading || !visit) {
    return (
      <PageContainer title="Visit" subtitle="Loading visit details...">
        <Typography>Loading...</Typography>
      </PageContainer>
    );
  }

  return (
    <PageContainer
      title={`Visit - ${visit.patientName}`}
      subtitle={`Doctor: ${visit.doctorName} · ${
        new Date(visit.visitDate).toLocaleString()
      }`}
    >
      {/* Summary header */}
      <Paper elevation={0} sx={{ p: 2, mb: 2 }}>
        <Typography variant="subtitle2" color="text.secondary">
          Visit ID: {visit.visitId}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Appointment ID: {visit.appointmentId ?? 'N/A'}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Signed: {visit.isSigned ? 'Yes' : 'No'}{' '}
          {visit.signedAt &&
            `at ${new Date(visit.signedAt).toLocaleString()}`}
        </Typography>
      </Paper>

      <Paper elevation={0}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tab} onChange={(_, newValue) => setTab(newValue)}>
            <Tab label="Clinical Notes" {...a11yProps(0)} />
            <Tab label="Vitals" {...a11yProps(1)} />
            <Tab label="Diagnoses" {...a11yProps(2)} />
            <Tab label="Procedures" {...a11yProps(3)} />
            <Tab label="Prescription" {...a11yProps(4)} />
          </Tabs>
        </Box>

        {/* Clinical Notes Tab */}
        {tab === 0 && (
          <Box p={2}>
            <Stack spacing={2}>
              <TextField
                label="Chief Complaint"
                name="chiefComplaint"
                value={notesForm.chiefComplaint}
                onChange={handleNotesChange}
                multiline
                minRows={2}
                fullWidth
                disabled={!canEdit || visit.isSigned}
              />
              <TextField
                label="History of Present Illness"
                name="historyOfPresentIllness"
                value={notesForm.historyOfPresentIllness}
                onChange={handleNotesChange}
                multiline
                minRows={3}
                fullWidth
                disabled={!canEdit || visit.isSigned}
              />
              <TextField
                label="Past Medical History"
                name="pastMedicalHistory"
                value={notesForm.pastMedicalHistory}
                onChange={handleNotesChange}
                multiline
                minRows={2}
                fullWidth
                disabled={!canEdit || visit.isSigned}
              />
              <TextField
                label="Medications History"
                name="medicationsHistory"
                value={notesForm.medicationsHistory}
                onChange={handleNotesChange}
                multiline
                minRows={2}
                fullWidth
                disabled={!canEdit || visit.isSigned}
              />
              <TextField
                label="Allergies"
                name="allergies"
                value={notesForm.allergies}
                onChange={handleNotesChange}
                multiline
                minRows={2}
                fullWidth
                disabled={!canEdit || visit.isSigned}
              />
              <TextField
                label="Physical Examination"
                name="physicalExamination"
                value={notesForm.physicalExamination}
                onChange={handleNotesChange}
                multiline
                minRows={3}
                fullWidth
                disabled={!canEdit || visit.isSigned}
              />
              <TextField
                label="Assessment"
                name="assessment"
                value={notesForm.assessment}
                onChange={handleNotesChange}
                multiline
                minRows={3}
                fullWidth
                disabled={!canEdit || visit.isSigned}
              />
              <TextField
                label="Plan"
                name="plan"
                value={notesForm.plan}
                onChange={handleNotesChange}
                multiline
                minRows={3}
                fullWidth
                disabled={!canEdit || visit.isSigned}
              />

              {canEdit && !visit.isSigned && (
                <Box display="flex" justifyContent="flex-end" mt={2}>
                  <Button
                    variant="contained"
                    onClick={() => updateVisitMutation.mutate()}
                    disabled={updateVisitMutation.isPending}
                  >
                    {updateVisitMutation.isPending ? 'Saving...' : 'Save Notes'}
                  </Button>
                </Box>
              )}
            </Stack>
          </Box>
        )}

        {/* Vitals Tab */}
        {tab === 1 && (
          <Box p={2}>
            <Stack spacing={2}>
              <Stack direction="row" spacing={2}>
                <TextField
                  label="Height (cm)"
                  name="heightCm"
                  value={vitalsForm.heightCm}
                  onChange={handleVitalsChange}
                  fullWidth
                  disabled={!canEdit}
                />
                <TextField
                  label="Weight (kg)"
                  name="weightKg"
                  value={vitalsForm.weightKg}
                  onChange={handleVitalsChange}
                  fullWidth
                  disabled={!canEdit}
                />
              </Stack>

              <Stack direction="row" spacing={2}>
                <TextField
                  label="Temperature (°C)"
                  name="temperatureC"
                  value={vitalsForm.temperatureC}
                  onChange={handleVitalsChange}
                  fullWidth
                  disabled={!canEdit}
                />
                <TextField
                  label="Pulse (bpm)"
                  name="pulseRate"
                  value={vitalsForm.pulseRate}
                  onChange={handleVitalsChange}
                  fullWidth
                  disabled={!canEdit}
                />
              </Stack>

              <Stack direction="row" spacing={2}>
                <TextField
                  label="Respiratory Rate"
                  name="respiratoryRate"
                  value={vitalsForm.respiratoryRate}
                  onChange={handleVitalsChange}
                  fullWidth
                  disabled={!canEdit}
                />
                <TextField
                  label="O2 Saturation (%)"
                  name="oxygenSaturation"
                  value={vitalsForm.oxygenSaturation}
                  onChange={handleVitalsChange}
                  fullWidth
                  disabled={!canEdit}
                />
              </Stack>

              <Stack direction="row" spacing={2}>
                <TextField
                  label="BP Systolic"
                  name="bloodPressureSystolic"
                  value={vitalsForm.bloodPressureSystolic}
                  onChange={handleVitalsChange}
                  fullWidth
                  disabled={!canEdit}
                />
                <TextField
                  label="BP Diastolic"
                  name="bloodPressureDiastolic"
                  value={vitalsForm.bloodPressureDiastolic}
                  onChange={handleVitalsChange}
                  fullWidth
                  disabled={!canEdit}
                />
              </Stack>

              <TextField
                label="Vitals Notes"
                name="notes"
                value={vitalsForm.notes}
                onChange={handleVitalsChange}
                multiline
                minRows={2}
                fullWidth
                disabled={!canEdit}
              />

              {canEdit && (
                <Box display="flex" justifyContent="flex-end" mt={2}>
                  <Button
                    variant="contained"
                    onClick={() => updateVitalsMutation.mutate()}
                    disabled={updateVitalsMutation.isPending}
                  >
                    {updateVitalsMutation.isPending
                      ? 'Saving...'
                      : 'Save Vitals'}
                  </Button>
                </Box>
              )}
            </Stack>
          </Box>
        )}
        {/* Diagnoses Tab */}
        {tab === 2 && (
          <Box p={2}>
            <VisitDiagnosesTab
              visitId={visit.visitId}
              readOnly={!hasRole(ROLES.Doctor)}
            />
          </Box>
        )}

        {/* Procedures Tab */}
        {tab === 3 && (
          <Box p={2}>
            <VisitProceduresTab
              visitId={visit.visitId}
              readOnly={!hasRole(ROLES.Doctor)}
            />
          </Box>
        )}

        {/* Prescription Tab */}
        {tab === 4 && (
          <Box p={2}>
            <VisitPrescriptionTab
              visitId={visit.visitId}
              readOnly={!hasRole(ROLES.Doctor)}
            />
          </Box>
        )}
      </Paper>
    </PageContainer>
  );
};