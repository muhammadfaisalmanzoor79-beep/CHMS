// src/features/visits/components/VisitPrescriptionTab.tsx
import { useEffect, useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Stack,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import Autocomplete from '@mui/material/Autocomplete';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  Prescription,
  PrescriptionItemRequest,
} from '../../prescriptions/api/prescriptionsApi';
import {
  getPrescriptionByVisit,
  createPrescription,
  updatePrescription,
} from '../../prescriptions/api/prescriptionsApi';
import type { MedicineItem } from '../../medicines/api/medicinesApi';
import { searchMedicines } from '../../medicines/api/medicinesApi';

interface VisitPrescriptionTabProps {
  visitId: number;
  readOnly?: boolean;
}

export const VisitPrescriptionTab = ({
  visitId,
  readOnly,
}: VisitPrescriptionTabProps) => {
  const queryClient = useQueryClient();

  const {
    data: prescription,
    isLoading,
    error,
  } = useQuery<Prescription | null>({
    queryKey: ['visit-prescription', visitId],
    queryFn: () => getPrescriptionByVisit(visitId),
  });

  const [openDialog, setOpenDialog] = useState(false);
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<PrescriptionItemRequest[]>([]);
  const [medOptions, setMedOptions] = useState<MedicineItem[]>([]);
  const [medSearch, setMedSearch] = useState('');

  // initialize local form state when prescription loads
  useEffect(() => {
    if (!prescription) {
      setNotes('');
      setItems([]);
      return;
    }
    setNotes(prescription.notes ?? '');
    setItems(
      prescription.items.map((i) => ({
        medicineId: i.medicineId ?? undefined,
        medicineName: i.medicineName,
        dosage: i.dosage ?? undefined,
        frequency: i.frequency ?? undefined,
        duration: i.duration ?? undefined,
        instructions: i.instructions ?? undefined,
      })),
    );
  }, [prescription]);

  useEffect(() => {
    let active = true;
    if (!medSearch) {
      setMedOptions([]);
      return;
    }
    (async () => {
      try {
        const result = await searchMedicines(medSearch);
        if (active) setMedOptions(result);
      } catch {
        // ignore
      }
    })();
    return () => {
      active = false;
    };
  }, [medSearch]);

  const createMutation = useMutation({
    mutationFn: () =>
      createPrescription({
        visitId,
        notes: notes || undefined,
        items,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['visit-prescription', visitId],
      });
      setOpenDialog(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: () =>
      updatePrescription(prescription!.prescriptionId, {
        notes: notes || undefined,
        items,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['visit-prescription', visitId],
      });
      setOpenDialog(false);
    },
  });

  const handleAddItem = () => {
    setItems((prev) => [
      ...prev,
      {
        medicineName: '',
        dosage: '',
        frequency: '',
        duration: '',
        instructions: '',
      },
    ]);
  };

  const handleRemoveItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleItemChange = (
    index: number,
    field: keyof PrescriptionItemRequest,
    value: any,
  ) => {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    );
  };

  const handleSave = () => {
    if (!prescription) {
      createMutation.mutate();
    } else {
      updateMutation.mutate();
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  // If error is 404, prescription is null; other errors could show text
  if (error) {
    // simplistic; you can refine by checking error.response.status
  }

  const hasPrescription = !!prescription;

  return (
    <Box>
      <Paper elevation={0} sx={{ p: 2, mb: 2 }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
        >
          <Box>
            <Typography variant="subtitle1">Prescription</Typography>
            {hasPrescription && prescription && (
              <Typography variant="body2" color="text.secondary">
                Issued on{' '}
                {new Date(prescription.issueDate).toLocaleString()}
              </Typography>
            )}
          </Box>
          {!readOnly && (
            <Button
              size="small"
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setOpenDialog(true)}
            >
              {hasPrescription ? 'Edit Prescription' : 'Create Prescription'}
            </Button>
          )}
        </Stack>
      </Paper>

      {isLoading ? (
        <Typography>Loading...</Typography>
      ) : !hasPrescription ? (
        <Typography color="text.secondary">
          No prescription created for this visit yet.
        </Typography>
      ) : (
        <Paper elevation={0} sx={{ p: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            Items
          </Typography>
          {prescription!.items.length === 0 ? (
            <Typography color="text.secondary">No items.</Typography>
          ) : (
            <Stack spacing={1}>
              {prescription!.items.map((i) => (
                <Paper
                  key={i.prescriptionItemId}
                  elevation={0}
                  sx={{ p: 1.5 }}
                >
                  <Typography variant="subtitle2">
                    {i.medicineName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {i.dosage && `${i.dosage} · `}{' '}
                    {i.frequency && `${i.frequency} · `}{' '}
                    {i.duration && `${i.duration}`}
                  </Typography>
                  {i.instructions && (
                    <Typography variant="body2" color="text.secondary">
                      {i.instructions}
                    </Typography>
                  )}
                </Paper>
              ))}
            </Stack>
          )}
        </Paper>
      )}

      {!readOnly && (
        <Dialog
          open={openDialog}
          onClose={() => !isPending && setOpenDialog(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            {hasPrescription ? 'Edit Prescription' : 'New Prescription'}
          </DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2}>
              <TextField
                label="General Notes"
                multiline
                minRows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                fullWidth
              />

              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
              >
                <Typography variant="subtitle2">Items</Typography>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={handleAddItem}
                >
                  Add Item
                </Button>
              </Stack>

              {items.length === 0 && (
                <Typography color="text.secondary">
                  No items yet. Click &quot;Add Item&quot;.
                </Typography>
              )}

              {items.map((item, index) => (
                <Paper key={index} elevation={0} sx={{ p: 1.5 }}>
                  <Stack spacing={1}>
                    <Autocomplete
                      options={medOptions}
                      getOptionLabel={(option) => option.name}
                      onInputChange={(_, value) => setMedSearch(value)}
                      onChange={(_, value) => {
                        if (value) {
                          handleItemChange(
                            index,
                            'medicineId',
                            value.medicineId,
                          );
                          handleItemChange(
                            index,
                            'medicineName',
                            value.name,
                          );
                        }
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Medicine"
                          value={item.medicineName}
                          onChange={(e) =>
                            handleItemChange(
                              index,
                              'medicineName',
                              e.target.value,
                            )
                          }
                        />
                      )}
                    />
                    <Stack direction="row" spacing={2}>
                      <TextField
                        label="Dosage"
                        value={item.dosage ?? ''}
                        onChange={(e) =>
                          handleItemChange(index, 'dosage', e.target.value)
                        }
                        fullWidth
                      />
                      <TextField
                        label="Frequency"
                        value={item.frequency ?? ''}
                        onChange={(e) =>
                          handleItemChange(index, 'frequency', e.target.value)
                        }
                        fullWidth
                      />
                    </Stack>
                    <Stack direction="row" spacing={2}>
                      <TextField
                        label="Duration"
                        value={item.duration ?? ''}
                        onChange={(e) =>
                          handleItemChange(index, 'duration', e.target.value)
                        }
                        fullWidth
                      />
                      <TextField
                        label="Instructions"
                        value={item.instructions ?? ''}
                        onChange={(e) =>
                          handleItemChange(
                            index,
                            'instructions',
                            e.target.value,
                          )
                        }
                        fullWidth
                      />
                    </Stack>
                    <Box display="flex" justifyContent="flex-end">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleRemoveItem(index)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </Stack>
                </Paper>
              ))}
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => setOpenDialog(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              variant="contained"
              disabled={isPending}
            >
              {isPending ? 'Saving...' : 'Save'}
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
};