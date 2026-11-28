import { TriangleAlert } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { PIPELINE } from '../data/pipeline.js';

const REQUIREMENTS = [
  { title: 'Backend pipeline integration', detail: 'A service that runs the four stages on uploaded media.' },
  { title: 'Trained model weights', detail: 'The parameters learned during training on the benchmark datasets.' },
  { title: 'Preprocessing scripts', detail: 'Frame, face and audio extraction that prepare a clip for the model.' },
  { title: 'API endpoints', detail: 'Routes the interface uses to submit a clip and fetch its report.' },
];

export default function Methodology() {
  return (
    <>
      <PageHeader title="Methodology">
        Four stages turn a raw clip into a verdict and a list of suspicious moments.
      </PageHeader>

      <aside className="disclaimer" aria-labelledby="disclaimer-title">
        <TriangleAlert size={22} aria-hidden="true" className="disclaimer__icon" />
        <div>
          <h2 id="disclaimer-title">Prototype disclaimer</h2>
          <p>
            This is a frontend prototype. Live inference requires backend pipeline integration, trained model weights, preprocessing
            scripts and API endpoints. None of them are connected here, so every result you see is predefined demo data.
          </p>
          <ul className="requirements">
            {REQUIREMENTS.map((item) => (
              <li key={item.title}>
                <div>
                  <strong>{item.title}</strong>
                  <span>{item.detail}</span>
                </div>
                <Badge tone="warning">Not connected</Badge>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <ol className="pipeline">
        {PIPELINE.map((stage, index) => {
          const Icon = stage.icon;
          return (
            <li key={stage.id} className="pipeline__stage">
              <div className="pipeline__rail" aria-hidden="true">
                <span className="pipeline__num">{index + 1}</span>
              </div>
              <article className="card pipeline__card" aria-labelledby={`stage-${stage.id}`}>
                <header className="pipeline__head">
                  <span className="pipeline__icon">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <h2 id={`stage-${stage.id}`}>
                    <span className="sr-only">Stage {index + 1}: </span>
                    {stage.title}
                  </h2>
                </header>
                <p className="pipeline__summary">{stage.summary}</p>
                <ul className="pipeline__steps">
                  {stage.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ul>
                <p className="pipeline__output">
                  <span>Produces</span> {stage.output}
                </p>
              </article>
            </li>
          );
        })}
      </ol>
    </>
  );
}
