const route = new URL(location.href)
if (route.searchParams.has('assault')) {
  document.body.replaceChildren()
  import('./ground/start')
} else {
  document.getElementById('assault')!.onclick = () => {
    route.searchParams.set('assault', '')
    location.assign(route)
  }
  import('./main')
}
