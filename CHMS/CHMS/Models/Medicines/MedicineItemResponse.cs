namespace CHMS.Models.Medicines
{
    public class MedicineItemResponse
    {
        public int MedicineId { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? GenericName { get; set; }
        public string? Strength { get; set; }
        public string? Form { get; set; }
    }
}
