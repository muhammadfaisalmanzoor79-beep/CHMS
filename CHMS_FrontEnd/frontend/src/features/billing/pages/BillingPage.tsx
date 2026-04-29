// src/features/billing/pages/BillingPage.tsx
import { useState, useMemo } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Button
} from '@mui/material';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import InfoIcon from '@mui/icons-material/Info';
import { PageContainer } from '../../../components/common/PageContainer';
import { useAuth } from '../../auth/AuthContext';
import { ROLES } from '../../../constants/roles';
import { Navigate } from 'react-router-dom';
import type { Invoice, Payment } from '../api/billingApi';
import {
  getInvoices,
  getInvoice,
  getPayments,
} from '../api/billingApi';
import { RecordPaymentDialog } from '../components/RecordPaymentDialog';

const STATUS_COLORS: Record<
  string,
  'default' | 'info' | 'success' | 'error' | 'warning'
> = {
  Draft: 'default',
  Unpaid: 'error',
  PartiallyPaid: 'warning',
  Paid: 'success',
  Cancelled: 'default',
};

export const BillingPage = () => {
  const { hasRole } = useAuth();

  if (!hasRole(ROLES.ClinicAdmin) && !hasRole(ROLES.Billing)) {
    return <Navigate to="/" replace />;
  }

  const { data: invoices, isLoading } = useQuery<Invoice[]>({
    queryKey: ['invoices'],
    queryFn: getInvoices,
  });

  const [selectedInvoiceId, setSelectedInvoiceId] = useState<number | null>(
    null,
  );

  const totalRevenue = useMemo(
    () =>
      (invoices ?? [])
        .filter((i) => i.status !== 'Cancelled')
        .reduce((sum, i) => sum + i.amountPaid, 0),
    [invoices],
  );

  const unpaidCount = useMemo(
    () => (invoices ?? []).filter((i) => i.status === 'Unpaid').length,
    [invoices],
  );

  const outstandingBalance = useMemo(
    () =>
      (invoices ?? [])
        .filter((i) => i.status !== 'Cancelled')
        .reduce((sum, i) => sum + i.balanceAmount, 0),
    [invoices],
  );

  return (
    <PageContainer
      title="Billing & Invoices"
      subtitle="Overview of invoices and payments for the clinic."
    >
      {/* Summary cards */}
      <Box mb={2}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <Paper elevation={0} sx={{ p: 2, flex: 1 }}>
            <Typography variant="subtitle2" color="text.secondary">
              Total Invoices
            </Typography>
            <Typography variant="h5">
              {(invoices ?? []).length}
            </Typography>
          </Paper>
          <Paper elevation={0} sx={{ p: 2, flex: 1 }}>
            <Typography variant="subtitle2" color="text.secondary">
              Unpaid Invoices
            </Typography>
            <Typography variant="h5">{unpaidCount}</Typography>
          </Paper>
          <Paper elevation={0} sx={{ p: 2, flex: 1 }}>
            <Typography variant="subtitle2" color="text.secondary">
              Revenue (Paid)
            </Typography>
            <Typography variant="h5">
              {totalRevenue.toLocaleString(undefined, {
                style: 'currency',
                currency: 'USD',
              })}
            </Typography>
          </Paper>
          <Paper elevation={0} sx={{ p: 2, flex: 1 }}>
            <Typography variant="subtitle2" color="text.secondary">
              Outstanding Balance
            </Typography>
            <Typography variant="h5">
              {outstandingBalance.toLocaleString(undefined, {
                style: 'currency',
                currency: 'USD',
              })}
            </Typography>
          </Paper>
        </Stack>
      </Box>

      {/* Invoices table */}
      <Paper elevation={0}>
        <Box p={2}>
          {isLoading ? (
            <Typography>Loading...</Typography>
          ) : (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Invoice #</TableCell>
                  <TableCell>Patient</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell align="right">Total</TableCell>
                  <TableCell align="right">Paid</TableCell>
                  <TableCell align="right">Balance</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(invoices ?? []).map((inv) => {
                  const color =
                    STATUS_COLORS[inv.status] ?? ('default' as const);

                  return (
                    <TableRow key={inv.invoiceId} hover>
                      <TableCell>{inv.invoiceNumber}</TableCell>
                      <TableCell>{inv.patientName}</TableCell>
                      <TableCell>
                        {new Date(inv.invoiceDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell align="right">
                        {inv.totalAmount.toFixed(2)}
                      </TableCell>
                      <TableCell align="right">
                        {inv.amountPaid.toFixed(2)}
                      </TableCell>
                      <TableCell align="right">
                        {inv.balanceAmount.toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={inv.status}
                          size="small"
                          color={color}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell align="right">
                        <IconButton
                          size="small"
                          onClick={() =>
                            setSelectedInvoiceId(inv.invoiceId)
                          }
                        >
                          <InfoIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {(!invoices || invoices.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={8}>
                      <Typography color="text.secondary">
                        No invoices found.
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </Box>
      </Paper>

      {selectedInvoiceId && (
        <InvoiceDetailDialog
          invoiceId={selectedInvoiceId}
          open={!!selectedInvoiceId}
          onClose={() => setSelectedInvoiceId(null)}
        />
      )}
    </PageContainer>
  );
};

interface InvoiceDetailDialogProps {
  invoiceId: number;
  open: boolean;
  onClose: () => void;
}

const InvoiceDetailDialog = ({
  invoiceId,
  open,
  onClose,
}: InvoiceDetailDialogProps) => {
  const queryClient = useQueryClient();

  const { data: invoice, isLoading } = useQuery<Invoice>({
    queryKey: ['invoice', invoiceId],
    queryFn: () => getInvoice(invoiceId),
  });

  const { data: payments } = useQuery<Payment[]>({
    queryKey: ['payments', invoiceId],
    queryFn: () => getPayments(invoiceId),
    enabled: !!invoiceId,
  });

  const [openPayment, setOpenPayment] = useState(false);

  const handlePaymentRecorded = () => {
    queryClient.invalidateQueries({ queryKey: ['invoices'] });
    queryClient.invalidateQueries({ queryKey: ['invoice', invoiceId] });
    queryClient.invalidateQueries({ queryKey: ['payments', invoiceId] });
  };

  const canRecordPayment =
    invoice && invoice.status !== 'Cancelled' && invoice.balanceAmount > 0;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Invoice Details</DialogTitle>
      <DialogContent dividers>
        {isLoading || !invoice ? (
          <Typography>Loading...</Typography>
        ) : (
          <Box>
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', md: 'center' }}
              mb={2}
            >
              <Box>
                <Typography variant="subtitle1" gutterBottom>
                  Invoice #{invoice.invoiceNumber}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Patient: {invoice.patientName}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  gutterBottom
                >
                  Date: {new Date(invoice.invoiceDate).toLocaleString()}
                </Typography>
              </Box>

              {canRecordPayment && (
                <Button
                  variant="contained"
                  size="small"
                  onClick={() => setOpenPayment(true)}
                >
                  Record Payment
                </Button>
              )}
            </Stack>

            <Box mt={2} mb={1}>
              <Typography variant="subtitle2" gutterBottom>
                Items
              </Typography>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Description</TableCell>
                    <TableCell align="right">Qty</TableCell>
                    <TableCell align="right">Unit Price</TableCell>
                    <TableCell align="right">Discount</TableCell>
                    <TableCell align="right">Tax</TableCell>
                    <TableCell align="right">Total</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(invoice.items ?? []).map((it) => (
                    <TableRow key={it.invoiceItemId}>
                      <TableCell>{it.description}</TableCell>
                      <TableCell align="right">
                        {it.quantity.toFixed(2)}
                      </TableCell>
                      <TableCell align="right">
                        {it.unitPrice.toFixed(2)}
                      </TableCell>
                      <TableCell align="right">
                        {it.discountAmount.toFixed(2)}
                      </TableCell>
                      <TableCell align="right">
                        {it.taxAmount.toFixed(2)}
                      </TableCell>
                      <TableCell align="right">
                        {it.lineTotal.toFixed(2)}
                      </TableCell>
                    </TableRow>
                  ))}
                  {(!invoice.items || invoice.items.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={6}>
                        <Typography color="text.secondary">
                          No items.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </Box>

            <Box mt={2}>
              <Typography variant="subtitle2" gutterBottom>
                Payments
              </Typography>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Date</TableCell>
                    <TableCell>Method</TableCell>
                    <TableCell>Reference</TableCell>
                    <TableCell align="right">Amount</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(payments ?? []).map((p) => (
                    <TableRow key={p.paymentId}>
                      <TableCell>
                        {new Date(p.paymentDate).toLocaleString()}
                      </TableCell>
                      <TableCell>{p.paymentMethod}</TableCell>
                      <TableCell>{p.referenceNumber}</TableCell>
                      <TableCell align="right">
                        {p.amount.toFixed(2)}
                      </TableCell>
                    </TableRow>
                  ))}
                  {(!payments || payments.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={4}>
                        <Typography color="text.secondary">
                          No payments.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </Box>
          </Box>
        )}
      </DialogContent>

      {invoice && (
        <RecordPaymentDialog
          open={openPayment}
          onClose={() => setOpenPayment(false)}
          invoiceId={invoice.invoiceId}
          onPaymentRecorded={handlePaymentRecorded}
          maxAmount={invoice.balanceAmount}
        />
      )}
    </Dialog>
  );
};