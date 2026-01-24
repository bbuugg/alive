.PHONY:push deploy init

all: push deploy

deploy:
	ssh root@47.109.86.108 "cd /www/wwwroot/alive.codeemo.cn && su www -c 'git checkout . && git pull --rebase'"

.IGNORE:push
push:
	@git add -A
	@git commit -m "update"
	@git push

init:
	npx prisma migrate dev --name init
	npx prisma generate

# 	npx prisma studio --config ./prisma.config.ts
