variable "aws_region" {
  description = "AWS region to deploy Penny infrastructure"
  type        = string
  default     = "ap-southeast-1"
}

variable "instance_type" {
  description = "EC2 instance type (t3.micro gives 2 vCPUs / 1 GB RAM; switch to t2.micro if your Free Tier tier requires it)"
  type        = string
  default     = "t3.micro"
}

variable "public_key_path" {
  description = "Path to your local SSH public key"
  type        = string
  default     = "~/.ssh/penny-ec2.pub"
}

variable "allowed_ssh_cidr" {
  description = "Your public IPv4 address in CIDR notation (e.g., 203.0.113.10/32)"
  type        = string  
}
