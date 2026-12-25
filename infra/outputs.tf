output "instance_id" {
  description = "EC2 Instance ID"
  value       = aws_instance.penny_server.id
}

output "public_ip" {
  description = "Public IPv4 address of the Penny server"
  value       = aws_instance.penny_server.public_ip
}

output "ssh_command" {
  description = "Command to SSH into the Penny EC2 instance"
  value       = "ssh -i ~/.ssh/penny-ec2 ubuntu@${aws_instance.penny_server.public_ip}"
}
