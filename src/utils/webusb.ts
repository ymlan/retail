export default async function webusb(imgbuf: unknown, cb: (() => void) | null = null) {
  try {
    if (!window.usbp) {
      const filters: USBDeviceFilter[] = []
      window.usbp = await navigator.usb.requestDevice({ filters })
    }

    try {
      if (!window.usbp.opened) {
        await window.usbp.open()
      }
    } catch (e) {
      console.log('USB open in progress')
    }

    let interfaceNumber: number
    try {
      interfaceNumber = window.usbp.configuration.interfaces[0].interfaceNumber
    } catch (e) {
      interfaceNumber = window.usbp.configurations[0].interfaces[0].interfaceNumber
      await window.usbp.selectConfiguration(1)
    }

    await window.usbp.claimInterface(interfaceNumber)

    let endpoint: USBEndpoint
    const interfacePrint = window.usbp.configuration.interfaces[0]
    for (const ep of interfacePrint.alternate.endpoints) {
      if (ep.direction === 'out') {
        endpoint = ep
        break
      }
    }

    const len = (imgbuf as ArrayBuffer).byteLength
    const windowSize = 64
    const start = 0
    const result = await window.usbp.transferOut(endpoint!.endpointNumber, imgbuf as ArrayBuffer)

    await window.usbp.releaseInterface(interfaceNumber)
    await window.usbp.close()
    console.log('webusb:58', 'End print loop')
    window.ulock = false
    if (cb) cb()

  } catch (error) {
    console.error('There was an error connecting to the printer:', error)
  } finally {
    window.ulock = false
  }
}
