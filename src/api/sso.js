import request from '@/utils/request'

export function ssoLogin(ticket) {
  return request({
    url: '/sso/login',
    headers: { isToken: false },
    method: 'get',
    params: { ticket }
  })
}
