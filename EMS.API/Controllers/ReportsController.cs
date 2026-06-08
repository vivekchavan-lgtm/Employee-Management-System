using EMS.API.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Text;

namespace EMS.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ReportsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ReportsController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/Reports/employees/csv
        [HttpGet("employees/csv")]
        public async Task<IActionResult> ExportEmployeesCsv()
        {
            var employees = await _context.Employees.ToListAsync();
            var csv = new StringBuilder();
            csv.AppendLine("Id,FirstName,LastName,Email,Phone,Salary,DepartmentId,JoiningDate");

            foreach (var e in employees)
            {
                csv.AppendLine($"{e.Id},{e.FirstName},{e.LastName},{e.Email},{e.Phone},{e.Salary},{e.DepartmentId},{e.JoiningDate:yyyy-MM-dd}");
            }

            return File(Encoding.UTF8.GetBytes(csv.ToString()), "text/csv", "employees_report.csv");
        }

        // GET: api/Reports/departments/csv
        [HttpGet("departments/csv")]
        public async Task<IActionResult> ExportDepartmentsCsv()
        {
            var departments = await _context.Departments.ToListAsync();
            var employees = await _context.Employees.ToListAsync();
            var csv = new StringBuilder();
            csv.AppendLine("DepartmentId,DepartmentName,EmployeeCount,TotalSalary");

            foreach (var d in departments)
            {
                var deptEmployees = employees.Where(e => e.DepartmentId == d.Id).ToList();
                csv.AppendLine($"{d.Id},{d.DepartmentName},{deptEmployees.Count},{deptEmployees.Sum(e => e.Salary)}");
            }

            return File(Encoding.UTF8.GetBytes(csv.ToString()), "text/csv", "departments_report.csv");
        }

        // GET: api/Reports/attendance/csv
        [HttpGet("attendance/csv")]
        public async Task<IActionResult> ExportAttendanceCsv()
        {
            var attendances = await _context.Attendances.ToListAsync();
            var employees = await _context.Employees.ToListAsync();
            var csv = new StringBuilder();
            csv.AppendLine("AttendanceId,EmployeeId,EmployeeName,Date,Status,CheckIn,CheckOut");

            foreach (var a in attendances)
            {
                var emp = employees.FirstOrDefault(e => e.Id == a.EmployeeId);
                var name = emp != null ? $"{emp.FirstName} {emp.LastName}" : "Unknown";
                csv.AppendLine($"{a.Id},{a.EmployeeId},{name},{a.Date:yyyy-MM-dd},{a.Status},{a.CheckIn},{a.CheckOut}");
            }

            return File(Encoding.UTF8.GetBytes(csv.ToString()), "text/csv", "attendance_report.csv");
        }

        // GET: api/Reports/salary/csv
        [HttpGet("salary/csv")]
        public async Task<IActionResult> ExportSalaryCsv()
        {
            var employees = await _context.Employees.ToListAsync();
            var departments = await _context.Departments.ToListAsync();
            var csv = new StringBuilder();
            csv.AppendLine("EmployeeId,FullName,Department,Salary");

            foreach (var e in employees)
            {
                var dept = departments.FirstOrDefault(d => d.Id == e.DepartmentId);
                var deptName = dept?.DepartmentName ?? "N/A";
                csv.AppendLine($"{e.Id},{e.FirstName} {e.LastName},{deptName},{e.Salary}");
            }

            return File(Encoding.UTF8.GetBytes(csv.ToString()), "text/csv", "salary_report.csv");
        }

        // GET: api/Reports/stats - Dashboard analytics data
        [HttpGet("stats")]
        public async Task<IActionResult> GetStats()
        {
            var employees = await _context.Employees.ToListAsync();
            var departments = await _context.Departments.ToListAsync();
            var attendances = await _context.Attendances.ToListAsync();

            // Hiring trend - employees per month
            var hiringTrend = employees
                .GroupBy(e => new { e.JoiningDate.Year, e.JoiningDate.Month })
                .Select(g => new { Month = $"{g.Key.Year}-{g.Key.Month:D2}", Count = g.Count() })
                .OrderBy(x => x.Month)
                .ToList();

            // Department stats
            var departmentStats = departments.Select(d => new
            {
                d.Id,
                d.DepartmentName,
                EmployeeCount = employees.Count(e => e.DepartmentId == d.Id),
                TotalSalary = employees.Where(e => e.DepartmentId == d.Id).Sum(e => e.Salary)
            }).ToList();

            // Attendance summary
            var attendanceSummary = new
            {
                TotalRecords = attendances.Count,
                Present = attendances.Count(a => a.Status == "Present"),
                Absent = attendances.Count(a => a.Status == "Absent"),
                Late = attendances.Count(a => a.Status == "Late")
            };

            return Ok(new
            {
                TotalEmployees = employees.Count,
                TotalDepartments = departments.Count,
                TotalAttendance = attendances.Count,
                TotalSalaryBudget = employees.Sum(e => e.Salary),
                HiringTrend = hiringTrend,
                DepartmentStats = departmentStats,
                AttendanceSummary = attendanceSummary
            });
        }
    }
}
