import { h, render } from 'vue'
import { Icon } from '@iconify/vue'
import { Icon as ExtraMarkerIcon } from 'leaflet-extra-markers'

export const mapMarker = new ExtraMarkerIcon({
  color: 'var(--deep-pink-color)',
  accentColor: 'var(--light-pink-color)',
  contentColor: 'var(--deep-pink-color)',
  content: () => {
    const container = document.createElement('span')

    Object.assign(container.style, {
      backgroundColor: 'var(--light-pink-color)',
      borderRadius: '50%',
      width: '20px',
      height: '20px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transform: 'translateX(-0.5px)',
    })

    render(
      h(Icon, {
        icon: 'material-symbols:fork-spoon',
        width: 16,
        height: 16,
      }),
      container,
    )

    return container
  },
  scale: 1,
  shadow: 'none',
})
