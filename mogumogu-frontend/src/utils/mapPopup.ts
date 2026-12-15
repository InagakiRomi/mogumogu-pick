import * as L from 'leaflet'

type MapPopupOptions = L.PopupOptions & {
  backgroundColor?: string
}

/** 建立共用Leaflet Popup，內容及外觀可由各頁面自訂 */
export function mapPopup(
  content: string | HTMLElement,
  { backgroundColor = 'var(--light-beige-color)', ...options }: MapPopupOptions = {},
): L.Popup {
  const popup = L.popup(options).setContent(content)

  popup.on('add', () => {
    const element = popup.getElement()

    // 背景與箭頭
    element
      ?.querySelectorAll<HTMLElement>('.leaflet-popup-content-wrapper, .leaflet-popup-tip')
      .forEach((el) => {
        Object.assign(el.style, {
          backgroundColor,
          color: 'var(--deep-brown-color)',
          boxShadow: '0 4px 16px rgba(105, 70, 56, 0.15)',
        })
      })

    // 外框
    const wrapper = element?.querySelector<HTMLElement>('.leaflet-popup-content-wrapper')

    if (wrapper) {
      Object.assign(wrapper.style, {
        borderRadius: '16px',
      })
    }

    // 文字內容
    const body = element?.querySelector<HTMLElement>('.leaflet-popup-content')

    if (body) {
      Object.assign(body.style, {
        color: 'var(--deep-brown-color)',
        fontSize: 'var(--font-size-body)',
        fontWeight: 'var(--font-weight-semibold)',
        fontFamily: 'inherit',
        lineHeight: '1.8',
        letterSpacing: '0.5px',
        margin: '16px 40px 16px 20px',
      })
    }

    // 關閉按鈕
    const close = element?.querySelector<HTMLElement>('.leaflet-popup-close-button')

    if (close) {
      Object.assign(close.style, {
        top: '8px',
        right: '8px',
        width: '26px',
        height: '26px',
        lineHeight: '26px',
        borderRadius: '50%',
        backgroundColor: 'var(--deep-beige-color)',
        color: 'var(--brown-color)',
        fontSize: 'var(--font-size-subtitle)',
      })
    }

    popup.update()
  })

  return popup
}
