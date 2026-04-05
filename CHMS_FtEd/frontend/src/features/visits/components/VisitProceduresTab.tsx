// src/features/visits/components/VisitProceduresTab.tsx
import { useEffect, useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  IconButton,
  Stack,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import Autocomplete from '@mui/material/Autocomplete';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  VisitProcedure,
  VisitProcedureRequest,
  ProcedureCatalogItem,
} from '../api/visitCodingApi';
import {
  getVisitProcedures,
  upsertVisitProcedures,
  searchProcedures,
} from '../api/visitCodingApi';

interface VisitProceduresTabProps {
  visitId: number;
  readOnly?: boolean;
}

export const VisitProceduresTab = ({
  visitId,
  readOnly,
}: VisitProceduresTabProps) => {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery<VisitProcedure[]>({
    queryKey: ['visit-procedures', visitId],
    queryFn: () => getVisitProcedures(visitId),
  });

  const [localItems, setLocalItems] = useState<VisitProcedureRequest[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedProc, setSelectedProc] =
    useState<ProcedureCatalogItem | null>(null);
  const [notes, setNotes] = useState('');
  const [options, setOptions] = useState<ProcedureCatalogItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!data) return;
    setLocalItems(
      data.map((p) => ({
        procedureId: p.procedureId,
        notes: p.notes ?? undefined,
      })),
    );
  }, [data]);

  useEffect(() => {
    let active = true;
    if (!searchTerm) {
      setOptions([]);
      return;
    }
    (async () => {
      try {
        const result = await searchProcedures(searchTerm);
        if (active) setOptions(result);
      } catch {
        // ignore
      }
    })();
    return () => {
      active = false;
    };
  }, [searchTerm]);

  const saveMutation = useMutation({
    mutationFn: () => upsertVisitProcedures(visitId, localItems),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['visit-procedures', visitId],
      });
      setOpenDialog(false);
      setSelectedProc(null);
      setNotes('');
    },
  });

  const handleRemove = (procId: number) => {
    setLocalItems((prev) => prev.filter((x) => x.procedureId !== procId));
  };

  const handleAdd = () => {
    if (!selectedProc) return;
    setLocalItems((prev) => {
      const filtered = prev.filter(
        (x) => x.procedureId !== selectedProc.procedureId,
      );
      return [
        ...filtered,
        {
          procedureId: selectedProc.procedureId,
          notes: notes || undefined,
        },
      ];
    });
    setSelectedProc(null);
    setNotes('');
  };

  const handleSaveAll = () => {
    saveMutation.mutate();
  };

  const resolvedDisplay = (): VisitProcedure[] => {
    const byId = new Map<number, VisitProcedure>();
    (data ?? []).forEach((p) => byId.set(p.procedureId, p));
    return localItems.map((item) => {
      const base = byId.get(item.procedureId);
      return {
        visitProcedureId: base?.visitProcedureId ?? 0,
        visitId,
        procedureId: item.procedureId,
        code: base?.code ?? '',
        name: base?.name ?? '',
        notes: item.notes ?? null,
      };
    });
  };

  const current = resolvedDisplay();

  return (
    <Box>
      <Paper elevation={0} sx={{ p: 2, mb: 2 }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
        >
          <Typography variant="subtitle1">Procedures</Typography>
          {!readOnly && (
            <Stack direction="row" spacing={1}>
              <Button
                size="small"
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={() => setOpenDialog(true)}
              >
                Add Procedure
              </Button>
              <Button
                size="small"
                variant="contained"
                onClick={handleSaveAll}
                disabled={saveMutation.isPending}
              >
                {saveMutation.isPending ? 'Saving...' : 'Save Procedures'}
              </Button>
            </Stack>
          )}
        </Stack>
      </Paper>

      {isLoading ? (
        <Typography>Loading...</Typography>
      ) : current.length === 0 ? (
        <Typography color="text.secondary">
          No procedures added for this visit.
        </Typography>
      ) : (
        <Stack spacing={1}>
          {current.map((p) => (
            <Paper key={p.procedureId} elevation={0} sx={{ p: 1.5 }}>
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                spacing={2}
              >
                <Typography variant="subtitle2">
                  {p.code ? `${p.code} - ` : ''}
                  {p.name}
                </Typography>

                {!readOnly && (
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => handleRemove(p.procedureId)}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                )}
              </Stack>
              {p.notes && (
                <Typography variant="body2" color="text.secondary" mt={0.5}>
                  {p.notes}
                </Typography>
              )}
            </Paper>
          ))}
        </Stack>
      )}

      {!readOnly && (
        <Dialog
          open={openDialog}
          onClose={() => setOpenDialog(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>Add Procedure</DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2}>
              <Autocomplete
                options={options}
                getOptionLabel={(option) =>
                  option.code ? `${option.code} - ${option.name}` : option.name
                }
                value={selectedProc}
                onChange={(_, value) => setSelectedProc(value)}
                onInputChange={(_, value) => setSearchTerm(value)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Search Procedure"
                    placeholder="Type code or name..."
                  />
                )}
                fullWidth
              />
              <TextField
                label="Notes"
                multiline
                minRows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                fullWidth
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>Close</Button>
            <Button
              onClick={handleAdd}
              variant="contained"
              disabled={!selectedProc}
            >
              Add
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
};