\# Veer Setu – Veteran Career Platform



A full-stack career platform designed to help retired Indian Armed Forces personnel transition into civilian employment opportunities.



Veer Setu connects veterans with civilian job opportunities by allowing them to create professional profiles, showcase their military experience and skills, apply for jobs, and generate resumes.



The project also demonstrates practical DevOps implementation through Docker, Docker Compose, Terraform, Ansible, and Nagios.



\## Project Objectives



\- Provide a dedicated employment platform for military veterans.

\- Help veterans showcase their service experience and transferable skills.

\- Enable job discovery and application tracking.

\- Generate professional resumes.

\- Provide administrators with tools to manage veterans, jobs, and applications.

\- Implement containerization, infrastructure automation, and service monitoring.



\## Technology Stack



| Component | Technologies |

|---|---|

| Frontend | React, Vite |

| Backend | Python, FastAPI |

| Database | PostgreSQL |

| Containerization | Docker, Docker Compose |

| Infrastructure Automation | Terraform |

| Configuration Management | Ansible |

| Monitoring | Nagios Core |

| Web Server | Nginx |

| Version Control | Git, GitHub |



\## Key Features



\### Veteran Portal

\- User registration and login.

\- Veteran profile management.

\- Military service and skills information.

\- Civilian job listings.

\- Job application submission.

\- Application status tracking.

\- Resume generation in PDF format.



\### Admin Portal

\- Admin authentication.

\- Veteran management.

\- Job listing management.

\- Application management.

\- Application status updates.

\- Dashboard overview.



\## Project Architecture



```text

&#x20;             USER

&#x20;              |

&#x20;              v

&#x20;      React Frontend

&#x20;       (Nginx :8080)

&#x20;              |

&#x20;              v

&#x20;       FastAPI Backend

&#x20;          (:8000)

&#x20;              |

&#x20;              v

&#x20;       PostgreSQL DB

&#x20;          (:5433)





&#x20;         DEVOPS LAYER

&#x20;              |

&#x20;     +--------+--------+

&#x20;     |        |        |

&#x20;   Docker  Terraform Ansible

&#x20;     |        |        |

&#x20;     +--------+--------+

&#x20;              |

&#x20;         Nagios Core

&#x20;          (:8082)

&#x20;              |

&#x20;        Service Monitoring

```



\## DevOps Implementation



\### 1. Docker and Docker Compose

\- Containerized frontend, backend, and PostgreSQL database.

\- Created Dockerfiles for frontend and backend.

\- Configured service communication through Docker Compose.

\- Implemented persistent database storage using Docker volumes.

\- Configured container health checks and restart policies.



\### 2. Terraform

\- Used Terraform with the Docker provider.

\- Automated creation of Docker resources.

\- Created a Docker network, volume, Nginx image, and test container.

\- Used Terraform commands to initialize, validate, plan, and apply infrastructure.



\### 3. Ansible

\- Automated Docker environment checks.

\- Created playbooks to verify application service availability.

\- Checked frontend and backend HTTP responses.

\- Verified PostgreSQL connectivity.



\### 4. Nagios Monitoring

\- Configured Nagios Core for infrastructure and service monitoring.

\- Monitored frontend availability.

\- Monitored backend health endpoint.

\- Monitored PostgreSQL connectivity.

\- Monitored local system services.



\## Application Ports



| Service | Port |

|---|---:|

| Frontend | 8080 |

| Backend | 8000 |

| PostgreSQL | 5433 |

| Nagios | 8082 |



\## Project Structure



```text

VeerSetu/

│

├── ansible/

│   ├── inventory/

│   └── playbooks/

│

├── backend/

│   ├── app/

│   │   ├── database/

│   │   ├── models/

│   │   ├── routes/

│   │   └── schemas/

│   ├── Dockerfile

│   └── requirements.txt

│

├── frontend/

│   ├── src/

│   │   └── pages/

│   ├── Dockerfile

│   └── nginx.conf

│

├── nagios/

│   ├── config/

│   └── docker-compose.yml

│

├── terraform/

│   └── main.tf

│

├── docker-compose.yml

└── .gitignore

```



\## Installation and Execution



\### Prerequisites



\- Docker Desktop

\- Git

\- Terraform

\- Ansible (for automation playbooks)



\### 1. Clone the repository



```bash

git clone https://github.com/adithyan05/Veer-Setu.git

cd Veer-Setu

```



\### 2. Start the application



```bash

docker compose up -d --build

```



\### 3. Access the application



\- Frontend: http://localhost:8080

\- Backend: http://localhost:8000

\- Backend Health: http://localhost:8000/api/health



\### 4. Verify running containers



```bash

docker ps

```



\### 5. Access Nagios



Start the Nagios monitoring stack using its Compose configuration in the `nagios` directory, then access the configured monitoring interface at:



http://localhost:8082



\## Future Enhancements



\- Kubernetes deployment and orchestration.

\- Horizontal and Vertical Pod Autoscaling.

\- Prometheus and Grafana integration.

\- CI/CD pipeline automation.

\- Cloud deployment.



\*These are planned enhancements, not part of the current implementation.\*



\## Project Information



\*\*Project:\*\* Veer Setu – Veteran Career Platform  

\*\*Category:\*\* Full-Stack Development and DevOps  

\*\*Developer:\*\* Adithyan S Pillai  

\*\*Repository:\*\* https://github.com/adithyan05/Veer-Setu



\---



\*\*Veer Setu – Bridging Military Experience with Civilian Opportunities.\*\*

