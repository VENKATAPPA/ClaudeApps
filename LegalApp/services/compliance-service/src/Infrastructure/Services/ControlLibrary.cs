using NyayaOne.ComplianceService.Application.Compliance.Commands;
using NyayaOne.ComplianceService.Domain.Entities;

namespace NyayaOne.ComplianceService.Infrastructure.Services;

/// <summary>
/// Curated control library seeded with Indian regulatory requirements.
/// </summary>
public class ControlLibrary : IControlLibrary
{
    public IEnumerable<(string id, string title, string desc, string category, Severity severity, string requirement)>
        GetControls(FrameworkType type) => type switch
    {
        FrameworkType.DPDP    => DpdpControls(),
        FrameworkType.SEBI    => SebiControls(),
        FrameworkType.RBI     => RbiControls(),
        FrameworkType.AML     => AmlControls(),
        _ => Enumerable.Empty<(string, string, string, string, Severity, string)>()
    };

    // ─── DPDP Act 2023 Controls ──────────────────────────────────────────────

    private static IEnumerable<(string, string, string, string, Severity, string)> DpdpControls() =>
    [
        ("DPDP-7.1",  "Consent Management",
            "Obtain explicit, informed, and specific consent before processing personal data",
            "Consent", Severity.Critical,
            "Section 6 – Consent must be free, specific, informed, unconditional and unambiguous"),

        ("DPDP-8.1",  "Data Principal Rights — Access",
            "Provide data principals mechanism to access their personal data within 30 days",
            "Individual Rights", Severity.High,
            "Section 11 – Right to information about personal data processing"),

        ("DPDP-8.2",  "Data Principal Rights — Correction",
            "Allow data principals to correct, complete or update inaccurate personal data",
            "Individual Rights", Severity.High,
            "Section 12 – Right to correction and erasure of personal data"),

        ("DPDP-8.3",  "Data Principal Rights — Erasure",
            "Enable data erasure upon withdrawal of consent or request by data principal",
            "Individual Rights", Severity.High,
            "Section 12 – Right to erasure when purpose is fulfilled or consent withdrawn"),

        ("DPDP-9.1",  "Data Localisation",
            "Ensure significant personal data is stored within India per government notification",
            "Data Localisation", Severity.Critical,
            "Section 16 – Government may restrict cross-border transfer to notified countries"),

        ("DPDP-10.1", "Privacy Notice",
            "Publish clear, accessible privacy notice describing processing purposes and rights",
            "Transparency", Severity.High,
            "Section 5 – Notice must itemize data collected and purpose of processing"),

        ("DPDP-11.1", "Data Breach Notification",
            "Report personal data breaches to the Data Protection Board within 72 hours",
            "Incident Response", Severity.Critical,
            "Section 8(6) – Significant data fiduciary must notify board of breach"),

        ("DPDP-12.1", "Significant Data Fiduciary — DPIA",
            "Conduct Data Protection Impact Assessment for high-risk processing activities",
            "Risk Assessment", Severity.High,
            "Section 10 – Significant data fiduciaries must conduct DPIA"),

        ("DPDP-13.1", "Grievance Redressal",
            "Appoint Data Protection Officer and publish grievance mechanism for data principals",
            "Governance", Severity.Medium,
            "Section 13 – Must designate contact person for grievance redressal"),

        ("DPDP-14.1", "Children Data Protection",
            "Obtain verifiable parental consent before processing data of minors under 18",
            "Special Categories", Severity.Critical,
            "Section 9 – Prohibition on processing personal data of children without consent"),

        ("DPDP-15.1", "Data Retention Policy",
            "Retain personal data only as long as purpose requires; delete thereafter",
            "Data Lifecycle", Severity.High,
            "Section 8(7) – Data must be erased when purpose is served"),

        ("DPDP-16.1", "Cross-Border Transfer Controls",
            "Maintain records of personal data transfers outside India",
            "Data Transfers", Severity.High,
            "Section 16 – Transfer only to government-approved countries or territories"),
    ];

    // ─── SEBI Cybersecurity Framework Controls ────────────────────────────────

    private static IEnumerable<(string, string, string, string, Severity, string)> SebiControls() =>
    [
        ("SEBI-CS-1.1", "Cybersecurity Policy",
            "Board-approved cybersecurity policy covering risk appetite and governance",
            "Governance", Severity.Critical,
            "SEBI Circular SEBI/HO/ITD/ITD_VAPT/P/CIR/2023/135 – Policy framework"),

        ("SEBI-CS-2.1", "Vulnerability Assessment",
            "Conduct VAPT of critical systems at least twice yearly",
            "Technical Controls", Severity.High,
            "SEBI Circular – Quarterly VAPT for market infrastructure institutions"),

        ("SEBI-CS-3.1", "Cyber Incident Reporting",
            "Report cyber incidents to SEBI CERT within 6 hours of detection",
            "Incident Response", Severity.Critical,
            "Circular – REs to report incidents to SEBI and CERT-In"),

        ("SEBI-CS-4.1", "Data Classification",
            "Classify all data assets by sensitivity and implement controls accordingly",
            "Data Management", Severity.High,
            "Circular – Data classification policy mandatory for all REs"),

        ("SEBI-CS-5.1", "Third-Party Risk Management",
            "Conduct due diligence and ongoing monitoring of critical IT vendors",
            "Third Party", Severity.High,
            "Circular – Third-party risk assessment framework"),

        ("SEBI-CS-6.1", "Audit Trail",
            "Maintain tamper-proof audit logs for all privileged user activities for 8 years",
            "Audit", Severity.Critical,
            "Circular – Audit trails must be maintained for minimum 8 years"),
    ];

    // ─── RBI IT Framework Controls ────────────────────────────────────────────

    private static IEnumerable<(string, string, string, string, Severity, string)> RbiControls() =>
    [
        ("RBI-IT-1.1", "IT Governance Framework",
            "Board-level IT Strategy Committee and IT Steering Committee constituted",
            "Governance", Severity.High,
            "RBI Master Direction 2023 – IT governance at board level"),

        ("RBI-IT-2.1", "Business Continuity Plan",
            "Maintain documented and tested BCP with RTO/RPO meeting RBI standards",
            "Resilience", Severity.Critical,
            "RBI MD – BCP must be tested at least annually"),

        ("RBI-IT-3.1", "Outsourcing Risk Management",
            "Due diligence and contractual controls for all IT outsourcing arrangements",
            "Third Party", Severity.High,
            "RBI MD – Outsourcing risk management policy"),

        ("RBI-IT-4.1", "Customer Data Protection",
            "Encryption of customer data in transit and at rest using approved algorithms",
            "Data Security", Severity.Critical,
            "RBI MD – Customer financial data must be encrypted at all times"),

        ("RBI-IT-5.1", "Cyber Crisis Management",
            "CCMP aligned with CERT-In and RBI guidelines for crisis response",
            "Incident Response", Severity.Critical,
            "RBI MD – Cyber Crisis Management Plan mandatory"),
    ];

    // ─── AML Controls ────────────────────────────────────────────────────────

    private static IEnumerable<(string, string, string, string, Severity, string)> AmlControls() =>
    [
        ("AML-1.1", "Customer Due Diligence",
            "Complete KYC/CDD for all customers before onboarding",
            "Know Your Customer", Severity.Critical,
            "PMLA 2002 – CDD mandatory for all financial transactions above threshold"),

        ("AML-2.1", "Enhanced Due Diligence",
            "Apply EDD for high-risk customers, PEPs, and correspondent banking relationships",
            "Know Your Customer", Severity.Critical,
            "PMLA – EDD required for politically exposed persons"),

        ("AML-3.1", "Suspicious Transaction Reporting",
            "File STR with FIU-IND within 7 days of forming suspicion",
            "Reporting", Severity.Critical,
            "PMLA – STR must be filed for suspicious transactions"),

        ("AML-4.1", "Cash Transaction Reporting",
            "Report cash transactions above ₹10 lakh to FIU-IND monthly",
            "Reporting", Severity.High,
            "PMLA – CTR filing within 15 days of the month end"),

        ("AML-5.1", "Record Keeping",
            "Maintain transaction and KYC records for minimum 5 years",
            "Record Management", Severity.High,
            "PMLA – Records must be preserved for 5 years from cessation of relationship"),

        ("AML-6.1", "AML Training",
            "Conduct annual AML training for all relevant staff",
            "Training", Severity.Medium,
            "PMLA – Staff must be trained to detect suspicious transactions"),
    ];
}
