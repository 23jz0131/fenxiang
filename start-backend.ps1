# 启动真实后端服务脚本
Set-Location "C:\Users\3jz\Desktop\ANQUANBIYEZHIZUO"
Write-Host "正在启动真实的Java后端服务..."
Write-Host "系统将调用真实的Yahoo和Rakuten API"
mvn spring-boot:run -Dspring-boot.run.profiles=cloud-9090