# Lab 03 — Why Is My Website Down? (Availability)

![Lab 03 Server Control Panel](../assets/screenshots/lab-03-desktop.png)

## Lab Overview
Diagnose a website outage, restart the stopped **Nginx** web server, enable start-at-boot, and prove recovery after a server reboot.

## Real-World Scenario
The BrightDesk company portal refuses to load even though the server machine is powered ON.

## Learning Objectives
- Understand **Availability** in the CIA Triad.
- Read a simple **Browser → Server → Nginx → Port 80** dependency diagram.
- Start a stopped service and enable automatic boot startup.

## Estimated Time
5 minutes · Reward: 100 XP

## Prerequisites
None.

## Step-by-Step GUI Instructions
1. Click **Refresh Website** inside the simulated browser and observe **ERR_CONNECTION_REFUSED**.
2. In the **Server Control Panel**, notice **Nginx** is **Stopped**.
3. Click **Start Nginx**, then click **Refresh Website** to see **HTTP 200 OK**.
4. Click **Enable Auto-start** so Nginx starts automatically on boot.
5. Click **Simulate Server Restart**, wait a moment, then click **Refresh Website** to confirm HTTP 200 OK returned on its own!
6. Click **Check My Work** and pass the Quick Check.

## Optional Linux Commands
```bash
curl localhost
systemctl status nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```
- `curl localhost`: Tests whether the local web server answers.
- `systemctl status nginx`: Shows active/inactive and enabled/disabled states.
- `sudo systemctl start nginx`: Starts Nginx immediately.
- `sudo systemctl enable nginx`: Configures automatic start after reboot.

## Expected Results
- Green animated request packet reaches Nginx and returns **HTTP 200 OK** both before and after simulated reboot.

## Common Mistakes
- Forgetting to click **Enable Auto-start** before restarting (Nginx stays stopped!).
- Forgetting to click **Refresh Website** after the restart finishes.

## Troubleshooting
- Wait ~1 second after pressing **Simulate Server Restart** before clicking **Refresh Website**.

## Knowledge Check
1. What does HTTP `200 OK` mean? (*The server returned the web page successfully.*)
2. Why enable auto-start? (*So routine reboots don't leave the website offline.*)

## Key Takeaways
- Availability can fail from simple configuration mistakes — not just cyberattacks.
- Always test reboot resilience after fixing a service.

## Real-World Relevance
Schools, clinics, and online stores rely on monitoring and auto-start policies to avoid costly downtime.
