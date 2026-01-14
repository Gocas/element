.PHONY: dist test
default: help

ROWINSELF_UI_VERSION := $(shell node -p "require('./package.json').version")

# build all theme
build-theme:
	npm run build:theme

install:
	npm install

install-cn:
	npm install --registry=https://registry.npmmirror.com

dev:
	npm run dev

play:
	npm run dev:play

new:
	node build/bin/new.js $(filter-out $@,$(MAKECMDGOALS))

new-lang:
	node build/bin/new-lang.js $(filter-out $@,$(MAKECMDGOALS))

dist: install
	npm run dist

deploy:
	@npm run deploy

pub:
	npm run pub

test:
	npm run test:watch

docker-up:
	ROWINSELF_UI_VERSION=$(ROWINSELF_UI_VERSION) docker compose up --build

docker-compose-up:
	ROWINSELF_UI_VERSION=$(ROWINSELF_UI_VERSION) docker-compose up --build

docker-down:
	ROWINSELF_UI_VERSION=$(ROWINSELF_UI_VERSION) docker compose down

docker-compose-down:
	ROWINSELF_UI_VERSION=$(ROWINSELF_UI_VERSION) docker-compose down

docker-config:
	ROWINSELF_UI_VERSION=$(ROWINSELF_UI_VERSION) docker compose config >/dev/null

docker-compose-config:
	ROWINSELF_UI_VERSION=$(ROWINSELF_UI_VERSION) docker-compose config >/dev/null

help:
	@echo "   \033[35mmake\033[0m \033[1m命令使用说明\033[0m"
	@echo "   \033[35mmake install\033[0m\t\033[0m\t\033[0m\t\033[0m\t---  安装依赖"
	@echo "   \033[35mmake new <component-name> [中文名]\033[0m\t---  创建新组件 package. 例如 'make new button 按钮'"
	@echo "   \033[35mmake dev\033[0m\t\033[0m\t\033[0m\t\033[0m\t---  开发模式"
	@echo "   \033[35mmake dist\033[0m\t\033[0m\t\033[0m\t\033[0m\t---  编译项目，生成目标文件"
	@echo "   \033[35mmake deploy\033[0m\t\033[0m\t\033[0m\t\033[0m\t---  部署 demo"
	@echo "   \033[35mmake pub\033[0m\t\033[0m\t\033[0m\t\033[0m\t---  发布到 npm 上"
	@echo "   \033[35mmake new-lang <lang>\033[0m\t\033[0m\t\033[0m\t---  为网站添加新语言. 例如 'make new-lang fr'"
