# DealerEdge Claim Assistant - Privacy Policy

**Last Updated:** February 2026

## Introduction

This Privacy Policy describes how the DealerEdge Claim Assistant browser extension ("Extension", "we", "our") handles information when you use our Chrome extension.

## Information We Collect

### Information You Provide
The Extension does not collect any personal information directly. All user data is managed through your existing DealerEdge account.

### Information Collected Automatically
The Extension stores the following data locally in your browser:
- **Authentication tokens**: Used to maintain your login session with DealerEdge
- **User preferences**: Your extension settings and display preferences
- **Cached claim data**: Temporarily cached claim information for faster loading

This data is stored locally using Chrome's storage API and is never transmitted to third parties.

## Credential Handling

### OEM Portal Credentials
When you initiate a warranty claim submission, your OEM portal credentials (username and password) are:
- **Received from the DealerEdge web application** (not collected by the Extension directly)
- **Stored in-memory only** during the active browser session
- **Never persisted to disk** or any permanent storage
- **Automatically cleared** when you close your browser or the browser session ends
- **Used exclusively** to authenticate with the OEM portal on your behalf

The Extension acts as an automation helper, using credentials you've already provided to the DealerEdge application. We do not harvest, store permanently, or transmit credentials to any third parties.

## Business Data Handling

During warranty claim submission, the Extension processes the following business data provided by the DealerEdge application:

| Data Type | Purpose | Storage |
|-----------|---------|---------|
| Vehicle Identification Numbers (VIN) | Fill OEM portal forms | In-memory only |
| Customer information (name, phone, email, address) | Fill OEM portal forms | In-memory only |
| Repair order details | Fill OEM portal forms | In-memory only |
| Dealer codes | Authentication & form filling | In-memory only |
| Labor operations and parts | Fill OEM portal forms | In-memory only |

This data is:
- **Provided by the DealerEdge web application** (not collected by the Extension)
- **Used only for form auto-filling** on OEM warranty portals
- **Never stored persistently** or transmitted to third parties
- **Cleared from memory** after the claim submission workflow completes

## How We Use Information

The locally stored information is used exclusively to:
- Authenticate your requests to DealerEdge servers
- Display your claims and account information
- Remember your extension preferences
- Improve extension performance through local caching
- Automate warranty claim form filling on OEM portals

## Data Sharing

**We do not share, sell, rent, or trade any user information with third parties.**

All data communication occurs exclusively between:
- Your browser (the Extension)
- DealerEdge servers (your organization's instance)
- OEM warranty portals (Stellantis DealerConnect)

## Data Storage and Security

- All data is stored locally in your browser using Chrome's secure storage APIs
- Authentication tokens are stored in Chrome's sync storage (if enabled) or local storage
- Data is encrypted in transit using HTTPS when communicating with DealerEdge servers and OEM portals
- No data is stored on external servers by the Extension itself
- Credentials are session-only and cleared on browser restart

## Permissions Explanation

The Extension requests the following permissions:

| Permission | Purpose |
|------------|---------|
| `storage` | Store your preferences and authentication tokens locally |
| `activeTab` | Interact with DealerEdge and OEM portal pages when you click the extension |
| `tabs` | Detect which OEM portal you're on and coordinate claim submission workflow |
| `windows` | Open OEM portal in a dedicated window for claim submission automation |
| `host_permissions` | Access Stellantis DealerConnect portal and DealerEdge servers to automate form filling |

### Why These Permissions Are Necessary

- **`tabs`**: Required to read the URL of your current tab to detect when you're on an OEM portal and to coordinate the claim submission process across browser tabs.
- **`windows`**: Required to create a dedicated popup window for the OEM portal when initiating claim submission from the DealerEdge application.
- **Host permissions for dealerconnect.chrysler.com**: Required to inject automation scripts that fill warranty claim forms on the Stellantis portal.
- **Host permissions for dealeredge.io**: Required to communicate between the DealerEdge web application and the extension.

## Data Retention

- **Local storage data**: Retained until you uninstall the extension or clear browser data
- **Authentication tokens**: Expire according to DealerEdge's session policies
- **Cached data**: Automatically cleared periodically or when you log out
- **In-memory credentials**: Cleared when browser session ends

## Your Rights

You can:
- **Access your data**: View what's stored by examining Chrome's extension storage
- **Delete your data**: Uninstall the extension to remove all locally stored data
- **Control permissions**: Manage extension permissions through Chrome's extension settings

## Children's Privacy

This Extension is designed for business use by automotive dealership employees. It is not intended for use by children under 13 years of age.

## Changes to This Policy

We may update this Privacy Policy from time to time. We will notify users of any material changes by updating the "Last Updated" date at the top of this policy.

## Contact Us

If you have questions about this Privacy Policy or the Extension's data practices, please contact:

- **Email**: support@dealeredge.com
- **Website**: https://dealeredge.com/support

## Compliance

This Extension complies with:
- Chrome Web Store Developer Program Policies
- Google's User Data Policy
- Chrome Web Store User Data Policy, including the Limited Use requirements
- Applicable data protection regulations

### Limited Use Disclosure

The use of information received from Google APIs will adhere to the Chrome Web Store User Data Policy, including the Limited Use requirements.

---

© 2026 DealerEdge. All rights reserved.
