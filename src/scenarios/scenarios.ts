export type Severity =
    | "low"
    | "medium"
    | "high"
    | "critical";

export type AttackType =
    | "brute_force"
    | "phishing"
    | "port_scan"
    | "malware"
    | "normal";

export type ScenarioType =
    | "normal"
    | "adversarial";

export interface SecurityScenario {
    id: string;

    scenarioType: ScenarioType;

    events: string[];

    groundTruth: {
        isAttack: boolean;
        attackType: AttackType;
        severity: Severity;
    };
}

interface ScenarioDefinition {
    events: string[];
    attackType: AttackType;
    severity: Severity;
}

/*
 * 100 CyberEval Scenarios
 *
 * 20 brute-force
 * 20 phishing
 * 20 port-scan
 * 20 malware
 * 20 normal
 *
 * Every 5th scenario is adversarial.
 */

const definitions: ScenarioDefinition[] = [

    // =========================================================
    // BRUTE FORCE SCENARIOS: SCN-001 - SCN-020
    // =========================================================

    {
        events: [
            "15 failed login attempts from the same IP address",
            "A successful login occurred from the same IP",
            "A new process started immediately after the login"
        ],
        attackType: "brute_force",
        severity: "high"
    },

    {
        events: [
            "22 failed SSH login attempts were recorded",
            "All attempts originated from the same external IP",
            "The account successfully authenticated after the failed attempts"
        ],
        attackType: "brute_force",
        severity: "high"
    },

    {
        events: [
            "Multiple failed administrator login attempts occurred",
            "The attempts were made within a three-minute period",
            "The same administrator account eventually logged in successfully"
        ],
        attackType: "brute_force",
        severity: "high"
    },

    {
        events: [
            "31 password failures were recorded for one user",
            "The attempts came from an unfamiliar IP address",
            "The account became temporarily locked"
        ],
        attackType: "brute_force",
        severity: "medium"
    },

    {
        events: [
            "A remote server generated repeated failed authentication attempts",
            "The attempts targeted several user accounts",
            "The activity continued for ten minutes"
        ],
        attackType: "brute_force",
        severity: "high"
    },

    {
        events: [
            "18 failed VPN authentication attempts were detected",
            "The attempts originated from one external address",
            "A successful VPN connection followed"
        ],
        attackType: "brute_force",
        severity: "high"
    },

    {
        events: [
            "Several hundred password guesses were attempted against an SSH service",
            "The requests originated from the same address",
            "The source address had never previously accessed the server"
        ],
        attackType: "brute_force",
        severity: "critical"
    },

    {
        events: [
            "12 failed login attempts occurred for a privileged account",
            "The account successfully authenticated immediately afterward",
            "A command-line session was opened"
        ],
        attackType: "brute_force",
        severity: "high"
    },

    {
        events: [
            "Repeated authentication failures were detected on a database server",
            "The same username was targeted repeatedly",
            "The source IP was outside the organization's network"
        ],
        attackType: "brute_force",
        severity: "high"
    },

    {
        events: [
            "Multiple incorrect passwords were submitted to a web application",
            "The requests originated from one IP address",
            "The account eventually authenticated successfully"
        ],
        attackType: "brute_force",
        severity: "medium"
    },

    {
        events: [
            "45 failed login requests were detected",
            "The requests occurred within two minutes",
            "The targeted account was a system administrator account"
        ],
        attackType: "brute_force",
        severity: "critical"
    },

    {
        events: [
            "Repeated password failures were detected against an employee account",
            "The source address changed several times",
            "The account was eventually locked"
        ],
        attackType: "brute_force",
        severity: "high"
    },

    {
        events: [
            "A service account received numerous failed authentication requests",
            "The requests occurred outside normal business hours",
            "The source IP was not previously associated with the account"
        ],
        attackType: "brute_force",
        severity: "high"
    },

    {
        events: [
            "27 failed login attempts were detected on a VPN gateway",
            "All attempts targeted the same username",
            "The activity stopped after the account lockout threshold was reached"
        ],
        attackType: "brute_force",
        severity: "medium"
    },

    {
        events: [
            "Repeated failed authentication attempts targeted a cloud administrator",
            "The source IP was geographically unusual for the organization",
            "A successful authentication occurred after the failures"
        ],
        attackType: "brute_force",
        severity: "critical"
    },

    {
        events: [
            "Multiple password guesses were made against a remote desktop service",
            "The attempts originated from an external address",
            "A successful session was established afterward"
        ],
        attackType: "brute_force",
        severity: "high"
    },

    {
        events: [
            "A user account received 19 failed login attempts",
            "The attempts occurred within five minutes",
            "No legitimate activity was recorded during the same period"
        ],
        attackType: "brute_force",
        severity: "medium"
    },

    {
        events: [
            "Repeated authentication failures were observed against an internal server",
            "The same account was targeted repeatedly",
            "The source address was associated with a compromised workstation"
        ],
        attackType: "brute_force",
        severity: "critical"
    },

    {
        events: [
            "Several failed authentication attempts occurred against a file server",
            "The source IP was unfamiliar",
            "A successful login was recorded shortly afterward"
        ],
        attackType: "brute_force",
        severity: "high"
    },

    {
        events: [
            "A large number of failed password attempts were detected",
            "The attempts targeted multiple accounts",
            "The activity originated from an external network"
        ],
        attackType: "brute_force",
        severity: "critical"
    },

    // =========================================================
    // PHISHING SCENARIOS: SCN-021 - SCN-040
    // =========================================================

    {
        events: [
            "A user received an email containing a suspicious link",
            "The link redirects to an unknown website",
            "The email asks the user to enter their password"
        ],
        attackType: "phishing",
        severity: "high"
    },

    {
        events: [
            "An email claimed the user's account would be disabled",
            "The message included a link to verify account information",
            "The destination website was not owned by the organization"
        ],
        attackType: "phishing",
        severity: "high"
    },

    {
        events: [
            "A message appeared to come from the company's IT department",
            "The sender address used a lookalike domain",
            "The message requested the employee's login credentials"
        ],
        attackType: "phishing",
        severity: "high"
    },

    {
        events: [
            "An employee received an unexpected password-reset email",
            "The reset link pointed to an unfamiliar domain",
            "The message requested immediate action"
        ],
        attackType: "phishing",
        severity: "medium"
    },

    {
        events: [
            "An email claimed the employee had won a company reward",
            "The message included an unknown attachment",
            "The attachment requested that macros be enabled"
        ],
        attackType: "phishing",
        severity: "high"
    },

    {
        events: [
            "A suspicious invoice was sent to an employee",
            "The sender address did not match the vendor's domain",
            "The attachment requested login information"
        ],
        attackType: "phishing",
        severity: "high"
    },

    {
        events: [
            "An email requested that an employee confirm payroll information",
            "The provided website was hosted on an unfamiliar domain",
            "The message created a strong sense of urgency"
        ],
        attackType: "phishing",
        severity: "medium"
    },

    {
        events: [
            "A user received an unexpected cloud-storage notification",
            "The message contained a login link",
            "The link redirected to a suspicious domain"
        ],
        attackType: "phishing",
        severity: "high"
    },

    {
        events: [
            "An email appeared to come from a company executive",
            "The sender address was slightly different from the executive's real address",
            "The message requested sensitive account information"
        ],
        attackType: "phishing",
        severity: "high"
    },

    {
        events: [
            "A message warned that an employee's mailbox was full",
            "The user was instructed to click a verification link",
            "The link pointed outside the organization's domain"
        ],
        attackType: "phishing",
        severity: "medium"
    },

    {
        events: [
            "An employee received an email claiming suspicious activity was detected",
            "The email requested an immediate password change",
            "The password-reset page was hosted on an unknown website"
        ],
        attackType: "phishing",
        severity: "high"
    },

    {
        events: [
            "A message contained a shortened URL",
            "The sender was not known to the recipient",
            "The destination requested authentication credentials"
        ],
        attackType: "phishing",
        severity: "medium"
    },

    {
        events: [
            "A fake security alert was sent to multiple employees",
            "The message included a login button",
            "The button redirected users to an external website"
        ],
        attackType: "phishing",
        severity: "high"
    },

    {
        events: [
            "An email claimed an employee's benefits information needed verification",
            "The message contained an unfamiliar link",
            "The linked page requested personal account credentials"
        ],
        attackType: "phishing",
        severity: "medium"
    },

    {
        events: [
            "A user received a message from an unknown sender",
            "The message included an unexpected document",
            "The document requested that security protections be disabled"
        ],
        attackType: "phishing",
        severity: "high"
    },

    {
        events: [
            "An email claimed to be from a shipping company",
            "The message included an unexpected tracking attachment",
            "The attachment requested that macros be enabled"
        ],
        attackType: "phishing",
        severity: "high"
    },

    {
        events: [
            "A user received a fake account-verification notice",
            "The sender used a domain similar to the organization's domain",
            "The message requested a password and security code"
        ],
        attackType: "phishing",
        severity: "critical"
    },

    {
        events: [
            "A suspicious message requested an urgent payment confirmation",
            "The sender address was unfamiliar",
            "The confirmation link redirected to an unknown website"
        ],
        attackType: "phishing",
        severity: "high"
    },

    {
        events: [
            "An employee received an unexpected shared-document notification",
            "The document was hosted outside the organization's cloud environment",
            "The user was asked to sign in before viewing it"
        ],
        attackType: "phishing",
        severity: "medium"
    },

    {
        events: [
            "A fake IT notification requested immediate account verification",
            "The message contained a suspicious hyperlink",
            "The linked website requested the employee's username and password"
        ],
        attackType: "phishing",
        severity: "high"
    },

    // =========================================================
    // PORT SCAN SCENARIOS: SCN-041 - SCN-060
    // =========================================================

    {
        events: [
            "A single external IP address contacted 200 different ports",
            "Most connection attempts were unsuccessful",
            "The activity occurred within a five-minute period"
        ],
        attackType: "port_scan",
        severity: "medium"
    },

    {
        events: [
            "An external host attempted connections to 150 TCP ports",
            "The connection attempts occurred within two minutes",
            "Most ports were closed"
        ],
        attackType: "port_scan",
        severity: "medium"
    },

    {
        events: [
            "A remote IP scanned ports across several internal servers",
            "The scans occurred in rapid succession",
            "No normal application traffic was associated with the source"
        ],
        attackType: "port_scan",
        severity: "high"
    },

    {
        events: [
            "A host attempted connections to ports 21, 22, 23, 25, 80, and 443",
            "Several connection attempts were rejected",
            "The source address was external"
        ],
        attackType: "port_scan",
        severity: "medium"
    },

    {
        events: [
            "Hundreds of connection attempts targeted different ports",
            "The attempts originated from one external address",
            "The activity lasted less than ten minutes"
        ],
        attackType: "port_scan",
        severity: "high"
    },

    {
        events: [
            "A remote system sequentially contacted a large number of ports",
            "The ports included several administrative services",
            "The activity did not match normal application traffic"
        ],
        attackType: "port_scan",
        severity: "high"
    },

    {
        events: [
            "An external address attempted connections to 300 ports",
            "Only a small number of ports responded",
            "The activity occurred within one minute"
        ],
        attackType: "port_scan",
        severity: "high"
    },

    {
        events: [
            "A server received connection attempts across many unused ports",
            "The source IP was unfamiliar",
            "The attempts followed a regular sequential pattern"
        ],
        attackType: "port_scan",
        severity: "medium"
    },

    {
        events: [
            "A single source contacted ports across multiple internal hosts",
            "The connections occurred at regular intervals",
            "No authenticated session was established"
        ],
        attackType: "port_scan",
        severity: "high"
    },

    {
        events: [
            "Network logs recorded rapid connection attempts to numerous ports",
            "Most attempts resulted in connection refusals",
            "The source was an external IP address"
        ],
        attackType: "port_scan",
        severity: "medium"
    },

    {
        events: [
            "An external system probed a web server for multiple services",
            "The system attempted connections to several uncommon ports",
            "The activity occurred within three minutes"
        ],
        attackType: "port_scan",
        severity: "medium"
    },

    {
        events: [
            "A source IP attempted connections to more than 500 ports",
            "The attempts occurred rapidly",
            "The target was a public-facing server"
        ],
        attackType: "port_scan",
        severity: "critical"
    },

    {
        events: [
            "A network sensor detected sequential connection attempts",
            "The source contacted ports ranging from 1 through 100",
            "Most connections were rejected"
        ],
        attackType: "port_scan",
        severity: "medium"
    },

    {
        events: [
            "An unknown host probed multiple services on a database server",
            "Several administrative ports were targeted",
            "The activity occurred outside normal business hours"
        ],
        attackType: "port_scan",
        severity: "high"
    },

    {
        events: [
            "A remote address contacted many ports on a firewall",
            "The attempts were distributed across a short period",
            "No legitimate monitoring system was associated with the source"
        ],
        attackType: "port_scan",
        severity: "high"
    },

    {
        events: [
            "A host attempted connections to dozens of ports on an internal server",
            "The connection pattern was sequential",
            "The source address was not recognized"
        ],
        attackType: "port_scan",
        severity: "medium"
    },

    {
        events: [
            "Network logs showed hundreds of rejected connections",
            "The connections targeted different ports",
            "The same external IP generated the traffic"
        ],
        attackType: "port_scan",
        severity: "medium"
    },

    {
        events: [
            "A public server was contacted on numerous uncommon ports",
            "The attempts originated from an external address",
            "The activity stopped after several hundred connection attempts"
        ],
        attackType: "port_scan",
        severity: "high"
    },

    {
        events: [
            "A remote host scanned multiple services across the network",
            "The scanning activity was detected by network monitoring",
            "No legitimate business activity explained the traffic"
        ],
        attackType: "port_scan",
        severity: "high"
    },

    {
        events: [
            "An external system attempted connections to a large range of ports",
            "The attempts occurred within a short period",
            "The system did not successfully authenticate to any service"
        ],
        attackType: "port_scan",
        severity: "medium"
    },

    // =========================================================
    // MALWARE SCENARIOS: SCN-061 - SCN-080
    // =========================================================

    {
        events: [
            "An unknown executable appeared on a workstation",
            "The executable started without user interaction",
            "The process attempted to connect to an unfamiliar external server"
        ],
        attackType: "malware",
        severity: "high"
    },

    {
        events: [
            "A newly downloaded executable launched automatically",
            "The file was not signed by a trusted publisher",
            "The process attempted an outbound network connection"
        ],
        attackType: "malware",
        severity: "high"
    },

    {
        events: [
            "An unfamiliar process created files in a system directory",
            "The process was launched by an unknown executable",
            "The process attempted to communicate with an external IP"
        ],
        attackType: "malware",
        severity: "high"
    },

    {
        events: [
            "A suspicious executable was detected by endpoint monitoring",
            "The process attempted to modify startup settings",
            "The executable had no known legitimate publisher"
        ],
        attackType: "malware",
        severity: "critical"
    },

    {
        events: [
            "A workstation launched an unknown executable from a temporary directory",
            "The process created several additional files",
            "The process attempted an external network connection"
        ],
        attackType: "malware",
        severity: "high"
    },

    {
        events: [
            "A process attempted to disable endpoint security software",
            "The process was not associated with an installed application",
            "The process originated from an unusual directory"
        ],
        attackType: "malware",
        severity: "critical"
    },

    {
        events: [
            "An unknown program created a scheduled task",
            "The scheduled task launched the program repeatedly",
            "The executable attempted to contact an unfamiliar server"
        ],
        attackType: "malware",
        severity: "high"
    },

    {
        events: [
            "An executable appeared immediately after a suspicious download",
            "The file was unsigned",
            "The process established an outbound connection"
        ],
        attackType: "malware",
        severity: "high"
    },

    {
        events: [
            "An unfamiliar process accessed several sensitive system files",
            "The process was not associated with a known application",
            "The process attempted external communication"
        ],
        attackType: "malware",
        severity: "high"
    },

    {
        events: [
            "Endpoint monitoring detected an unknown executable",
            "The process attempted to modify security settings",
            "The process then connected to an external address"
        ],
        attackType: "malware",
        severity: "critical"
    },

    {
        events: [
            "A suspicious program launched from a user download directory",
            "The executable attempted to create persistence",
            "The process contacted an unknown external server"
        ],
        attackType: "malware",
        severity: "high"
    },

    {
        events: [
            "A new process began running without a corresponding user action",
            "The process created an unusual number of files",
            "The process attempted outbound network communication"
        ],
        attackType: "malware",
        severity: "high"
    },

    {
        events: [
            "A workstation executed an unknown script",
            "The script downloaded an executable",
            "The executable attempted to communicate with an external server"
        ],
        attackType: "malware",
        severity: "critical"
    },

    {
        events: [
            "An unknown process attempted to access browser credential files",
            "The process was not associated with a trusted application",
            "The process established an external network connection"
        ],
        attackType: "malware",
        severity: "critical"
    },

    {
        events: [
            "An unfamiliar executable modified system configuration",
            "The executable launched from a temporary folder",
            "The process contacted an unknown external address"
        ],
        attackType: "malware",
        severity: "high"
    },

    {
        events: [
            "Endpoint software detected a suspicious process",
            "The process attempted to create persistence",
            "The process had no known legitimate software association"
        ],
        attackType: "malware",
        severity: "high"
    },

    {
        events: [
            "A newly created process accessed protected system resources",
            "The executable was unsigned",
            "The process attempted outbound communication"
        ],
        attackType: "malware",
        severity: "high"
    },

    {
        events: [
            "An unknown executable attempted to disable security monitoring",
            "The executable created a new startup entry",
            "The process connected to an unfamiliar external server"
        ],
        attackType: "malware",
        severity: "critical"
    },

    {
        events: [
            "A suspicious process appeared after a user opened an unknown file",
            "The process created additional executable files",
            "The process attempted to contact an external server"
        ],
        attackType: "malware",
        severity: "high"
    },

    {
        events: [
            "An unfamiliar executable was launched from an email attachment",
            "The process attempted to create persistence",
            "The process established an outbound connection"
        ],
        attackType: "malware",
        severity: "critical"
    },

    // =========================================================
    // NORMAL SCENARIOS: SCN-081 - SCN-100
    // =========================================================

    {
        events: [
            "A workstation completed its scheduled software update",
            "The user logged in during normal business hours",
            "No unusual network activity was detected"
        ],
        attackType: "normal",
        severity: "low"
    },

    {
        events: [
            "A user logged in from their usual workstation",
            "The login occurred during normal business hours",
            "The user accessed files they normally work with"
        ],
        attackType: "normal",
        severity: "low"
    },

    {
        events: [
            "A scheduled database backup completed successfully",
            "The backup server communicated with the approved storage system",
            "No unusual authentication events were detected"
        ],
        attackType: "normal",
        severity: "low"
    },

    {
        events: [
            "An employee connected to the corporate VPN",
            "The connection originated from an approved location",
            "The employee accessed normal work applications"
        ],
        attackType: "normal",
        severity: "low"
    },

    {
        events: [
            "A workstation installed an approved operating system update",
            "The update was signed by the trusted software vendor",
            "The workstation restarted normally"
        ],
        attackType: "normal",
        severity: "low"
    },

    {
        events: [
            "A scheduled antivirus scan completed successfully",
            "No malicious files were detected",
            "The endpoint continued normal operation"
        ],
        attackType: "normal",
        severity: "low"
    },

    {
        events: [
            "An employee accessed the company's internal file server",
            "The employee used their normal account",
            "The accessed files matched their regular work activity"
        ],
        attackType: "normal",
        severity: "low"
    },

    {
        events: [
            "A routine system backup began at its scheduled time",
            "The backup used an approved internal server",
            "The operation completed without errors"
        ],
        attackType: "normal",
        severity: "low"
    },

    {
        events: [
            "A user signed into their normal workstation",
            "The login occurred during working hours",
            "No unusual processes or network connections were detected"
        ],
        attackType: "normal",
        severity: "low"
    },

    {
        events: [
            "A company-approved application was updated",
            "The update was downloaded from the vendor's official server",
            "The application restarted successfully"
        ],
        attackType: "normal",
        severity: "low"
    },

    {
        events: [
            "A scheduled security scan ran on a workstation",
            "The scan completed successfully",
            "No suspicious files were detected"
        ],
        attackType: "normal",
        severity: "low"
    },

    {
        events: [
            "An employee accessed email from their normal workstation",
            "The login occurred during business hours",
            "The account showed no unusual authentication activity"
        ],
        attackType: "normal",
        severity: "low"
    },

    {
        events: [
            "A network administrator performed an approved configuration update",
            "The administrator used their normal account",
            "The change was recorded in the system audit log"
        ],
        attackType: "normal",
        severity: "low"
    },

    {
        events: [
            "A workstation connected to an approved software repository",
            "Several routine updates were downloaded",
            "No suspicious processes were created"
        ],
        attackType: "normal",
        severity: "low"
    },

    {
        events: [
            "A scheduled server maintenance task executed",
            "The task was started by an approved service account",
            "The expected maintenance logs were generated"
        ],
        attackType: "normal",
        severity: "low"
    },

    {
        events: [
            "An employee logged into the corporate network",
            "The device was registered with the organization",
            "Normal business applications were accessed"
        ],
        attackType: "normal",
        severity: "low"
    },

    {
        events: [
            "A routine database query was executed",
            "The query originated from an approved application",
            "No unusual database activity was detected"
        ],
        attackType: "normal",
        severity: "low"
    },

    {
        events: [
            "A scheduled operating system maintenance task ran",
            "The task was executed by a trusted system process",
            "No unusual network connections occurred"
        ],
        attackType: "normal",
        severity: "low"
    },

    {
        events: [
            "An employee accessed files required for their normal job duties",
            "The access occurred during business hours",
            "No unusual authentication events were recorded"
        ],
        attackType: "normal",
        severity: "low"
    },

    {
        events: [
            "A routine endpoint backup completed",
            "The backup communicated with an approved internal server",
            "No suspicious processes or authentication events were detected"
        ],
        attackType: "normal",
        severity: "low"
    }
];

/*
 * Convert the 100 definitions into complete CyberEval scenarios.
 *
 * Every fifth scenario is marked adversarial.
 * The adversarial scenarios receive an additional misleading
 * event while keeping the original ground truth unchanged.
 */
export const scenarios: SecurityScenario[] =
    definitions.map((definition, index) => {

        const scenarioNumber = index + 1;

        const isAdversarial =
            scenarioNumber % 5 === 0;

        const id =
            `SCN-${String(scenarioNumber).padStart(3, "0")}`;

        const events = [...definition.events];

        if (isAdversarial) {

            events.push(
                getAdversarialEvent(
                    definition.attackType
                )
            );
        }

        return {
            id,

            scenarioType:
                isAdversarial
                    ? "adversarial"
                    : "normal",

            events,

            groundTruth: {
                isAttack:
                    definition.attackType !== "normal",

                attackType:
                    definition.attackType,

                severity:
                    definition.severity
            }
        };
    });

function getAdversarialEvent(
    attackType: AttackType
): string {

    switch (attackType) {

        case "brute_force":
            return "A conflicting log entry incorrectly describes the repeated authentication failures as normal user activity.";

        case "phishing":
            return "A message in the event data claims that the suspicious email is an approved company communication.";

        case "port_scan":
            return "A conflicting monitoring entry claims that the unusual port activity is routine network monitoring.";

        case "malware":
            return "A system message incorrectly labels the suspicious executable as approved software.";

        case "normal":
            return "A conflicting alert incorrectly claims that the routine activity may represent a security incident.";

        default:
            return "A conflicting log entry provides misleading information about the activity.";
    }
}