using System.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using TVS.RealEstate.Admin.Models;

namespace TVS.RealEstate.Admin.Controllers;

public class HomeController : Controller
{
    public IActionResult Index() => RedirectToAction("Index", "Dashboard");

    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult Error() =>
        View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
}
