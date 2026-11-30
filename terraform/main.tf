
terraform {
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 3.0"
    }
  }
}

provider "docker" {
  host = "npipe:////./pipe/docker_engine"
}

# --------------------------------
# 1. Create Docker Network
# --------------------------------

resource "docker_network" "veer_setu_network" {
  name = "veer-setu-terraform-network"
}

# --------------------------------
# 2. Create Docker Volume
# --------------------------------

resource "docker_volume" "veer_setu_volume" {
  name = "veer-setu-terraform-volume"
}

# --------------------------------
# 3. Download Nginx Docker Image
# --------------------------------

resource "docker_image" "nginx" {
  name         = "nginx:alpine"
  keep_locally = true
}

# --------------------------------
# 4. Create Nginx Test Container
# --------------------------------

resource "docker_container" "veer_setu_test" {
  name  = "veer-setu-terraform-test"
  image = docker_image.nginx.image_id

  networks_advanced {
    name = docker_network.veer_setu_network.name
  }

  ports {
    internal = 80
    external = 8081
  }
}

# --------------------------------
# 5. Terraform Outputs
# --------------------------------

output "docker_network_name" {
  value = docker_network.veer_setu_network.name
}

output "docker_volume_name" {
  value = docker_volume.veer_setu_volume.name
}

output "nginx_container_name" {
  value = docker_container.veer_setu_test.name
}

output "nginx_container_port" {
  value = "http://localhost:8081"
}
