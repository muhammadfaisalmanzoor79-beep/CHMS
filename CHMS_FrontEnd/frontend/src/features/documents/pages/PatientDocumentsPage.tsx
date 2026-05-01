// src/features/documents/pages/PatientDocumentsPage.tsx
import { useParams, Navigate, useNavigate} from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  IconButton,
  Stack,
  Button,
} from '@mui/material';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import GetAppIcon from '@mui/icons-material/GetApp';
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useSnackbar } from 'notistack';
import { useState } from 'react';
import type { DocumentModel } from '../api/documentsApi';
import {
  getDocumentsByPatient,
  downloadDocument,
  deleteDocument,
} from '../api/documentsApi';
import { PageContainer } from '../../../components/common/PageContainer';
import { UploadDocumentDialog } from '../components/UploadDocumentDialog';
import { useAuth } from '../../auth/AuthContext';
import { ROLES } from '../../../constants/roles';

export const PatientDocumentsPage = () => {
  const params = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  const { hasRole } = useAuth();

  const patientId = Number(params.id);

  if (!patientId || Number.isNaN(patientId)) {
    return <Navigate to="/patients" replace />;
  }

  const canEdit =
    hasRole(ROLES.ClinicAdmin) ||
    hasRole(ROLES.Receptionist) ||
    hasRole(ROLES.Doctor);

  const { data, isLoading, isError, error } = useQuery<DocumentModel[]>({
    queryKey: ['patient-documents', patientId],
    queryFn: () => getDocumentsByPatient(patientId),
  });

  const [openUpload, setOpenUpload] = useState(false);

  const handleUploaded = () => {
    queryClient.invalidateQueries({
      queryKey: ['patient-documents', patientId],
    });
  };

  const handleDownload = async (doc: DocumentModel) => {
    try {
      await downloadDocument(doc);
    } catch (e: any) {
      const msg =
        e?.response?.data?.message ||
        e?.message ||
        'Failed to download document';
      enqueueSnackbar(msg, { variant: 'error' });
    }
  };

  const handleDelete = async (doc: DocumentModel) => {
    if (!canEdit) return;
    const confirm = window.confirm(
      `Delete document "${doc.originalFileName}"?`,
    );
    if (!confirm) return;

    try {
      await deleteDocument(doc.documentId);
      enqueueSnackbar('Document deleted', { variant: 'success' });
      queryClient.invalidateQueries({
        queryKey: ['patient-documents', patientId],
      });
    } catch (e: any) {
      const msg =
        e?.response?.data?.message ||
        e?.message ||
        'Failed to delete document';
      enqueueSnackbar(msg, { variant: 'error' });
    }
  };

  const docs = data ?? [];

  return (
    <PageContainer
      title="Patient Documents"
      subtitle={`Patient ID: ${patientId}`}
      actions={
        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/patients')}
          >
            Back to Patients
          </Button>
          {canEdit && (
            <Button
              variant="contained"
              size="small"
              onClick={() => setOpenUpload(true)}
            >
              Upload Document
            </Button>
          )}
        </Stack>
      }
    >
      <Paper elevation={0}>
        <Box p={2}>
          {isLoading ? (
            <Typography>Loading...</Typography>
          ) : isError ? (
            <Typography color="error">
              Failed to load documents:{' '}
              {error instanceof Error ? error.message : 'Unknown error'}
            </Typography>
          ) : docs.length === 0 ? (
            <Typography color="text.secondary">
              No documents for this patient yet.
            </Typography>
          ) : (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Type</TableCell>
                  <TableCell>File Name</TableCell>
                  <TableCell>Size (KB)</TableCell>
                  <TableCell>Uploaded</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {docs.map((d) => (
                  <TableRow key={d.documentId} hover>
                    <TableCell>{d.documentType}</TableCell>
                    <TableCell>{d.originalFileName}</TableCell>
                    <TableCell>
                      {(d.fileSizeBytes / 1024).toFixed(1)}
                    </TableCell>
                    <TableCell>
                      {new Date(d.uploadedDate).toLocaleString()}
                    </TableCell>
                    <TableCell align="right">
                      <IconButton
                        size="small"
                        onClick={() => handleDownload(d)}
                      >
                        <GetAppIcon fontSize="small" />
                      </IconButton>
                      {canEdit && (
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDelete(d)}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Box>
      </Paper>

      {canEdit && (
        <UploadDocumentDialog
          open={openUpload}
          onClose={() => setOpenUpload(false)}
          patientId={patientId}
          onUploaded={handleUploaded}
        />
      )}
    </PageContainer>
  );
};