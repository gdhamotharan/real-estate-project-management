using System.Net.Http.Headers;
using System.Text;
using Microsoft.AspNetCore.DataProtection;
using PropIntel.Api.Data;

namespace PropIntel.Api.Services;

/// <summary>
/// The one way out to other systems. Features that need an outside service (OCR, maps, land records and so on)
/// ask here for a client, so address, sign-in and timeout come from the configuration.
/// </summary>
public class ExternalApi(IHttpClientFactory clients, IDataProtectionProvider protection)
{
    public const string ClientName = "external";
    private readonly IDataProtector _protector = protection.CreateProtector("PropIntel.IntegrationSecret");

    public string Protect(string secret) => _protector.Protect(secret);

    /// <summary>The stored key, for a library that signs its own requests.</summary>
    public string Reveal(Integration integration) => integration.Secret.Length > 0 ? _protector.Unprotect(integration.Secret) : "";

    public HttpClient Client(Integration integration)
    {
        var client = clients.CreateClient(ClientName);
        client.BaseAddress = new Uri(integration.BaseUrl);
        client.Timeout = TimeSpan.FromSeconds(integration.TimeoutSeconds);
        var secret = integration.Secret.Length > 0 ? _protector.Unprotect(integration.Secret) : "";
        switch (integration.AuthType)
        {
            case "apiKey": client.DefaultRequestHeaders.TryAddWithoutValidation(integration.HeaderName, secret); break;
            case "bearer": client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", secret); break;
            case "basic": client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Basic", Convert.ToBase64String(Encoding.UTF8.GetBytes($"{integration.UserName}:{secret}"))); break;
        }
        return client;
    }

    /// <summary>Calls the address once and reports exactly what came back.</summary>
    public async Task<(bool Ok, string Result)> Test(Integration integration)
    {
        try
        {
            using var response = await Client(integration).GetAsync("", HttpCompletionOption.ResponseHeadersRead);
            return (response.IsSuccessStatusCode, $"HTTP {(int)response.StatusCode} {response.ReasonPhrase}");
        }
        catch (TaskCanceledException) { return (false, "No answer within the time limit"); }
        catch (HttpRequestException e) { return (false, $"Could not connect: {e.HttpRequestError}"); }
        catch (System.Security.Cryptography.CryptographicException) { return (false, "The stored key cannot be read on this computer. Enter it again."); }
    }
}
