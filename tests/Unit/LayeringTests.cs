using System.Reflection;

namespace GeoAssets.Unit;

/// <summary>Spec §2.1: Api → Application → Domain ← Infrastructure. Domain has no I/O and references no other layer.</summary>
public class LayeringTests
{
    private static string[] Refs(Assembly a) => a.GetReferencedAssemblies().Select(n => n.Name!).ToArray();

    [Fact]
    public void Domain_references_no_other_layer()
        => Assert.DoesNotContain(Refs(typeof(GeoAssets.Domain.DomainMarker).Assembly), n => n.StartsWith("GeoAssets."));

    [Fact]
    public void Application_references_only_Domain()
        => Assert.All(Refs(typeof(GeoAssets.Application.ApplicationMarker).Assembly).Where(n => n.StartsWith("GeoAssets.")), n => Assert.Equal("GeoAssets.Domain", n));
}
