import CryptoJS from 'crypto-js'

const APP_ID = 'lc4c6530b08cf345e2'
const APP_SECRET = 'db8bec9bb8664a4789600ec134a668'

// Camera info from device label
const CAMERA_SERIAL = '7924DAAPSFF5B7C'
const CAMERA_CODE = 'L2F71DC5'

const BASE_URL = '/imou-api/openapi/http/api'

let _token = null
let _tokenExpiry = 0

function buildSystem(token) {
  const time = Math.floor(Date.now() / 1000)
  const sign = CryptoJS.MD5(`time=${time}&appSecret=${APP_SECRET}`).toString()
  const sys = { ver: '1.0', sign, appId: APP_ID, time, id: crypto.randomUUID() }
  if (token) sys.accessToken = token
  return sys
}

async function call(cmd, params = {}, token = null) {
  const res = await fetch(`${BASE_URL}?cmd=${cmd}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ system: buildSystem(token), params }),
  })
  const text = await res.text()
  if (!text) throw new Error(`IMOU [${cmd}] empty response (HTTP ${res.status}). Proxy có thể chưa hoạt động — thử restart dev server.`)
  let json
  try { json = JSON.parse(text) } catch {
    throw new Error(`IMOU [${cmd}] invalid JSON (HTTP ${res.status}): ${text.slice(0, 200)}`)
  }
  if (json.result?.code !== '0') {
    throw new Error(`IMOU [${cmd}] ${json.result?.msg ?? 'error'} (code: ${json.result?.code})`)
  }
  return json.params?.data ?? json.params
}

async function getToken() {
  if (_token && Date.now() / 1000 < _tokenExpiry - 60) return _token
  const data = await call('accessToken')
  _token = data.accessToken
  _tokenExpiry = data.expireTime
  return _token
}

// Bind camera to this developer app using serial number + security code
export async function bindCamera() {
  const token = await getToken()
  await call('bindDeviceByCloudId', {
    deviceId: CAMERA_SERIAL,
    checkCode: CAMERA_CODE,
  }, token)
}

export async function fetchDeviceList() {
  const token = await getToken()
  const data = await call('deviceBaseList', { bindingNum: 50, beginNum: 0 }, token)
  return data.deviceList ?? []
}

export async function fetchLiveStreamUrl(deviceId) {
  const token = await getToken()
  // protocol: 2 = HLS (playable in browser via hls.js)
  const data = await call('getLiveStreamInfo', { deviceId, streamId: 0, protocol: 2 }, token)
  return data.hls ?? data.url ?? null
}
