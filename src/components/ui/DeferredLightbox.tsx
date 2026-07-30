import Lightbox, {
  type LightboxExternalProps,
} from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";

export default function DeferredLightbox(props: LightboxExternalProps) {
  return <Lightbox {...props} />;
}
