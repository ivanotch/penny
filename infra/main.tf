terraform {
  required_version = ">= 1.5.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

# Use the account's default VPC
data "aws_vpc" "default" {
  default = true
}

# Dynamically fetch the latest official Ubuntu 24.04 LTS (Noble) AMI from Canonical
data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"] # Canonical

  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd-gp3/ubuntu-noble-24.04-amd64-server-*"]
  }

  filter {
    name   = "virtualization-type"
    values = ["hvm"]
  }
}

# Upload your local public key so AWS installs it on the EC2 instance
resource "aws_key_pair" "penny" {
  key_name   = "penny-ec2-key"
  public_key = file(pathexpand(var.public_key_path))
}

# Firewall: open HTTP/HTTPS globally, lock SSH to your IP only
resource "aws_security_group" "penny_sg" {
  name        = "penny-web-sg"
  description = "Allow HTTP/HTTPS from anywhere and SSH from admin IP only"
  vpc_id      = data.aws_vpc.default.id

  ingress {
    description = "SSH from your IP only"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = [var.allowed_ssh_cidr]
  }

  ingress {
    description = "HTTP from web"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "HTTPS from web"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    description = "Allow all outbound traffic (Docker pulls, apt updates, Gemini API)"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name    = "penny-web-sg"
    Project = "penny"
  }
}

# Provision the Ubuntu EC2 server
resource "aws_instance" "penny_server" {
  ami                         = data.aws_ami.ubuntu.id
  instance_type               = var.instance_type
  key_name                    = aws_key_pair.penny.key_name
  vpc_security_group_ids      = [aws_security_group.penny_sg.id]
  associate_public_ip_address = true
  user_data                   = file("${path.module}/user_data.sh")
  user_data_replace_on_change = true


  root_block_device {
    volume_size = 20
    volume_type = "gp3"
    encrypted   = true
  }

  # Enforce IMDSv2 (security best practice for EC2 metadata)
  metadata_options {
    http_tokens = "required"
  }

  tags = {
    Name    = "penny-server"
    Project = "penny"
  }
}
