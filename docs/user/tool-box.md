# DHIS2 Admin Toolbox { #tool-box }

## What the tool is for { #tool-box-about }

The DHIS2 Admin Toolbox lists the admin tools that the HISP Centre implementation team releases for DHIS2. For each tool, it shows the latest release and the version that is installed on your DHIS2 instance. It is for system administrators who keep these tools up to date.

## Before you start { #tool-box-before-you-start }

- The toolbox works with DHIS2 v40 and later.
- To open the toolbox, you need the `ALL` authority, or a user role that gives access to the **DHIS2 Admin Toolbox** app.
- To see every installed tool, you need the `ALL` authority. DHIS2 only lists the apps that you have access to (see [Known limitations](#tool-box-limitations)).
- The browser must be able to reach `https://dhis2-utils.github.io`. The toolbox reads the list of tools and releases from that address, not from your DHIS2 instance.

The toolbox only reads data. It does not install, change or delete anything.

## Install the tool { #tool-box-install }

The tools are not published on the App Hub. Install them from their GitHub releases.

1. Open the [latest release](https://github.com/dhis2-utils/tool-box/releases/latest) of the toolbox on GitHub.
2. Download the `.zip` file from the **Assets** section of the release.
3. In DHIS2, open the **App Management** app.
4. Upload the `.zip` file. <!-- VERIFY IN APP: the App Management upload control label on v40-v43. -->

The toolbox opens from the DHIS2 app menu as **DHIS2 Admin Toolbox**.

## Check which tools need an update { #tool-box-check-updates }

1. Open the **DHIS2 Admin Toolbox** app.
2. Read the **Status** column of the table.

The table has one row for each tool:

| Column | What it shows |
| --- | --- |
| **Tool** | The tool name, with a link to its GitHub repository. |
| **Installed** | The version that is installed on this instance, or `-` when the tool is not installed. |
| **Latest** | The version of the latest release. |
| **Released** | The date of the latest release. |
| **Status** | One of the status values in the following table. |
| **Download** | A link to the `.zip` file of the latest release. When the release has no `.zip` file, a **Release page** link opens the release on GitHub. |

| Status | Meaning |
| --- | --- |
| **Up to date** | The installed version is the latest release, or newer. |
| **Update available** | A newer release than the installed version exists. |
| **Not installed** | The tool is not installed, or DHIS2 does not show it to you. |
| **No release yet** | The tool has no release on GitHub. |
| **Unknown** | The toolbox cannot read the installed apps, so it cannot compare versions. |

The line **Index updated** above the table shows when the list of releases was last updated.

## Update a tool { #tool-box-update }

1. In the **Download** column, click **Download** for the tool.
2. In DHIS2, open the **App Management** app.
3. Upload the `.zip` file.

DHIS2 replaces the installed version with the new one. Read the **Upgrading** section of the release notes before you update. Some releases need extra steps, for example a release that changes the app key installs as a separate app.

## Messages { #tool-box-messages }

- **Could not load the tool index**: the browser cannot reach `https://dhis2-utils.github.io`. A firewall or proxy can block it. Ask your network administrator to allow the address.
- **The tool index is out of date**: the list of releases has not been updated for more than three days, so newer releases can be missing.
- **Could not read installed apps**: DHIS2 did not return the list of installed apps. The table shows the releases, but every status is **Unknown**.
- **Limited view of installed apps**: you do not have the `ALL` authority, so tools that you cannot open show as **Not installed**.

## Known limitations { #tool-box-limitations }

- The toolbox cannot install or update tools. Download the `.zip` file and upload it in the **App Management** app.
- DHIS2 only lists the apps that you have access to. Without the `ALL` authority, tools that you cannot open show as **Not installed**.
- The toolbox finds an installed tool by its app key, and otherwise by its display name. A tool installed at an old release with both a different key and a different name shows as **Not installed**. This can apply to some 0.x releases.
- The list of releases is updated once a day. A new release can take up to a day to show.
