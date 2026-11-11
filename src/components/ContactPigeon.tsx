import '../styles/contact-pigeon.css';
const base = '/renaissance_pigeon_layers/';
export default function ContactPigeon({ className = '' }: { className?: string }) {
  return (<svg
  className={`contact-pigeon ${className}`}
  viewBox="0 0 574 628"
  width="574"
  height="628"
  role="img"
  aria-label="Pigeon carrying a letter, perched on a hand, with gently swaying ribbons"
  xmlns="http://www.w3.org/2000/svg"
>
  <g aria-hidden="true">
    <image href={`${base}01_hand_and_sleeve.png`} width="574" height="628" />
    <g>
      <image href={`${base}02_pigeon_body.png`} width="574" height="628" />
      <image href={`${base}03_pigeon_feet.png`} width="574" height="628" />
    </g>
    <image href={`${base}04_ribbon_bow.png`} width="574" height="628" />
    <image href={`${base}05_ribbon_hanging.png`} width="574" height="628" />
    <g className="ribbon-upper">
      <image href={`${base}06_ribbon_upper_tail.png`} width="574" height="628" />
    </g>
    <g className="ribbon-lower">
      <image href={`${base}07_ribbon_lower_tail.png`} width="574" height="628" />
    </g>
    <g className="envelope">
      <image href={`${base}08_pink_envelope.png`} width="574" height="628" />
    </g>
  </g>
</svg>);
}
