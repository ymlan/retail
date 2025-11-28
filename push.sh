#!/bin/bash

quasar build
pushd .
cd dist
rm -rf ~/Code/iPaddler/frogposapp/retail
mv spa ~/Code/iPaddler/frogposapp/retail
cd ~/Code/iPaddler
#測試階段不要 deploy 以免影響運營,拿掉 deploy， 按錯也沒事
firebase deploy --only hosting:frogposapp

# rm -rf /Users/ymlan/Code/FrogPOSInvoice/app/src/main/assets
# popd
# cd dist
# mv spa  /Users/ymlan/Code/FrogPOSInvoice/app/src/main/assets

popd

# https://qimeifrog.web.app/qimeipic/47198921374161WHT.jpg
# https://qimeifrog.web.app/qimeipic/icon192.png
# https://qimeifrog.web.app/qimeipic/icon192.png
