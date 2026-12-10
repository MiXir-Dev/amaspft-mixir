import Lightbox, {
  type LightboxExternalProps,
} from "yet-another-react-lightbox";
import Counter from "yet-another-react-lightbox/plugins/counter";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/counter.css";

export default function DeferredLightbox(props: LightboxExternalProps) {
  const many = (props.slides?.length ?? 0) > 1;

  return (
    <Lightbox
      animation={{ fade: 0, swipe: 300 }}
      zoom={{ maxZoomPixelRatio: 2.5, scrollToZoom: true }}
      {...props}
      plugins={[...(many ? [Counter] : []), Zoom, ...(props.plugins ?? [])]}
      className={["amaspft-lightbox", props.className]
        .filter(Boolean)
        .join(" ")}
    />
  );
}
