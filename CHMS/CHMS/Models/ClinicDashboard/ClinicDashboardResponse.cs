namespace CHMS.Models.ClinicDashboard
{
    public class ClinicDashboardResponse
    {
        public int TotalPatients { get; set; }
        public int TotalAppointmentsToday { get; set; }
        public int CompletedAppointmentsToday { get; set; }
        public decimal RevenueThisMonth { get; set; }
        public int NewPatientsThisMonth { get; set; }
    }
}
