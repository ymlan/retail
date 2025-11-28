#!/bin/bash

quasar build
pushd .
cd dist
scp -r spa ipc.frogpos.app:WWW/retail

#測試階段不要 deploy 以免影響運營
#firebase deploy --only hosting:frogposapp

# rm -rf /Users/ymlan/Code/FrogPOSInvoice/app/src/main/assets
# popd
# cd dist
# mv spa  /Users/ymlan/Code/FrogPOSInvoice/app/src/main/assets

popd

# https://qimeifrog.web.app/qimeipic/47198921374161WHT.jpg
# https://qimeifrog.web.app/qimeipic/icon192.png
# https://qimeifrog.web.app/qimeipic/icon192.png
