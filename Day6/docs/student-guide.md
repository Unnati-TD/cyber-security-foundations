# Day 6 Student Guide — Cloud Security: CNAPP vs CSPM

## Shared Responsibility Model
- **Cloud provider:** Physical data centers, networking hardware, and underlying virtualization infrastructure.
- **Customer:** Cloud account configuration, identities and permissions, data protection, application code, and workloads you deploy.

## CSPM vs CNAPP

| Aspect | CSPM | CNAPP |
| :--- | :--- | :--- |
| **Full Name** | Cloud Security Posture Management | Cloud-Native Application Protection Platform |
| **Core Question** | *"Is the cloud set up safely?"* | *"Is the whole application safe, from code to running workload?"* |
| **Focus** | Cloud account misconfigurations & compliance gaps (public storage, open ports) | Includes CSPM **plus** CWPP (workloads), CIEM (identities/permissions), and IaC/container scanning |
| **Best Fit** | Teams starting with cloud configuration and compliance | Teams running containers, serverless, or multi-cloud apps |

> Note: Product features overlap and vary across vendors.

## Lab Goal
1. Inspect `cloud-config.json` and remediate the mock public-storage and open-port settings.
2. Read `risk-scenarios.txt` and classify each sample risk as `CSPM` ("CSPM can find it") or `CNAPP` ("needs wider CNAPP features").
3. Run `cyberlab answer d6` and `cyberlab verify d6`.
