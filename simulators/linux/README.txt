CYBERSHARKS | CSF Linux Simulator Collection

START HERE: Open index.html in a browser.
Each module folder contains self-contained HTML files. Files can be uploaded individually to your website; no CSS or JavaScript dependencies are required.
Relative link to ../index.html is optional when hosting an individual simulator.

Instructional use: These are Walk-phase guided independent practice activities. Crawl is instructor-led and Run is performed on real systems under the existing ticket/work-order process.

Implementation notes:
- Checklist is verified against simulated system state, not fixed command strings.
- Several familiar command variants are supported, but this is a bounded training simulation, not a full Linux interpreter.
- An editor is available by typing nano <file>, and crontab -e opens the crontab editor.
- No simulated change affects a real machine. Refreshing or resetting restarts the activity.
- The simulated command parser does not implement arbitrary pipes, arbitrary programs, scripting languages, shell conditionals, or physical VM setup.
- Real-installation, hardware, privileged security tools, and other inherently physical activities remain for the instructor-led and real-workflow parts of the curriculum.
- Test these in your actual website embedding context before assigning them.

SOURCE: 2. CSF-Linux Playbook.docx, grouped by its Linux modules.

CONTENTS:
01-filesystem/01-navigation.html | Filesystem Reconnaissance
01-filesystem/02-project-workspace.html | Project Workspace Deployment
01-filesystem/03-text-investigation.html | Log and Text Investigation
02-identity-access/01-account-deployment.html | Account Deployment
02-identity-access/02-file-permissions.html | Shared Project Access
03-processes-services/01-processes.html | Process Investigation
03-processes-services/02-service-failure.html | Service and Script Troubleshooting
04-software/01-apt-install.html | APT Software Deployment
04-software/02-dnf-install.html | DNF Package Deployment
05-storage/01-filesystem-mount.html | Storage Mount Recovery
06-scripting-automation/01-bash-scripts.html | Bash Script Repair
06-scripting-automation/02-cron-jobs.html | Scheduled Task Administration
07-networking-security/01-ip-routing.html | IP and Routing Investigation
07-networking-security/02-dns-diagnosis.html | DNS Troubleshooting
07-networking-security/03-firewall.html | SSH Firewall Remediation
08-containers/01-container-lifecycle.html | Docker Container Lifecycle
09-boot-recovery/01-boot-target.html | Systemd Boot Target Repair
