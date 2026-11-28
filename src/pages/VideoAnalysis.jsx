import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Play } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader.jsx';
import VideoInputPanel from '../components/analysis/VideoInputPanel.jsx';
import SelectedVideoCard from '../components/analysis/SelectedVideoCard.jsx';
import ForensicTimeline from '../components/analysis/ForensicTimeline.jsx';
import AnalysisProgress from '../components/analysis/AnalysisProgress.jsx';
import AuthenticityReport from '../components/analysis/AuthenticityReport.jsx';
import { SAMPLES, getSample } from '../data/samples.js';
import { ANALYSIS_STAGES } from '../data/pipeline.js';
import { useToast } from '../context/ToastContext.jsx';
import { createReport, downloadJson, isVideoFile, pickProfileForFile } from '../utils/analysis.js';

const STAGE_MS = 700;
const RUN_MS = ANALYSIS_STAGES.length * STAGE_MS + 250;
const FALLBACK_DURATION = 60;

export default function VideoAnalysis() {
  const { notify } = useToast();
  const [searchParams] = useSearchParams();
  const sampleParam = searchParams.get('sample');

  const [sampleId, setSampleId] = useState(() => getSample(sampleParam)?.id ?? SAMPLES[0].id);
  const [upload, setUpload] = useState(null); // { file, url, meta, previewFailed }
  const [phase, setPhase] = useState('idle'); // 'idle' | 'running' | 'done'
  const [completed, setCompleted] = useState(0);
  const [report, setReport] = useState(null);
  const [activeSegmentId, setActiveSegmentId] = useState(null);

  const timers = useRef([]);
  const videoRef = useRef(null);
  const uploadUrl = useRef(null);

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  const resetRun = useCallback(() => {
    clearTimers();
    setPhase('idle');
    setCompleted(0);
    setReport(null);
    setActiveSegmentId(null);
  }, [clearTimers]);

  const releaseUpload = useCallback(() => {
    if (uploadUrl.current) URL.revokeObjectURL(uploadUrl.current);
    uploadUrl.current = null;
  }, []);

  // Stop timers and free the preview URL when leaving the page.
  useEffect(
    () => () => {
      clearTimers();
      releaseUpload();
    },
    [clearTimers, releaseUpload],
  );

  // Arriving from the sample library (/analysis?sample=...) preselects that clip.
  useEffect(() => {
    const sample = getSample(sampleParam);
    if (!sample) return;
    releaseUpload();
    setUpload(null);
    setSampleId(sample.id);
    resetRun();
  }, [sampleParam, releaseUpload, resetRun]);

  const sample = getSample(sampleId) ?? SAMPLES[0];

  const info = useMemo(() => {
    if (upload) {
      const { file, meta, url, previewFailed } = upload;
      return {
        kind: 'upload',
        name: file.name,
        source: 'Local upload',
        previewUrl: previewFailed ? null : url,
        duration: meta?.duration ?? null,
        resolution: meta?.width ? `${meta.width} × ${meta.height}` : null,
        frameRate: null,
        format: file.type || file.name.split('.').pop().toUpperCase(),
        sizeBytes: file.size,
      };
    }
    return {
      kind: 'sample',
      name: sample.fileName,
      source: sample.source,
      previewUrl: null,
      duration: sample.metadata.duration,
      resolution: sample.metadata.resolution,
      frameRate: sample.metadata.frameRate,
      format: sample.metadata.format,
      sizeBytes: sample.metadata.sizeBytes,
    };
  }, [upload, sample]);

  const handleSelectSample = (id) => {
    releaseUpload();
    setUpload(null);
    setSampleId(id);
    resetRun();
  };

  const handleUpload = (file) => {
    if (!isVideoFile(file)) {
      notify({ tone: 'warning', title: 'That is not a video file', message: `“${file.name}” could not be used. Choose an MP4, MOV, WebM or similar file.` });
      return;
    }
    releaseUpload();
    const url = URL.createObjectURL(file);
    uploadUrl.current = url;
    setUpload({ file, url, meta: null, previewFailed: false });
    resetRun();
    notify({ tone: 'info', title: 'Video selected', message: file.name });
  };

  const handleClearUpload = () => {
    releaseUpload();
    setUpload(null);
    resetRun();
  };

  const handleVideoMetadata = (event) => {
    const { duration, videoWidth, videoHeight } = event.currentTarget;
    setUpload((current) =>
      current ? { ...current, meta: { duration: Number.isFinite(duration) ? duration : null, width: videoWidth, height: videoHeight } } : current,
    );
  };

  const handleVideoError = () => {
    setUpload((current) => (current ? { ...current, previewFailed: true } : current));
    notify({ tone: 'warning', title: 'Preview unavailable', message: 'Your browser cannot play this format. The demo analysis still works.' });
  };

  const runAnalysis = () => {
    if (phase === 'running') return;
    clearTimers();
    const profile = upload ? pickProfileForFile(upload.file) : sample;
    const snapshot = { name: info.name, kind: info.kind, duration: info.duration };

    setReport(null);
    setActiveSegmentId(null);
    setCompleted(0);
    setPhase('running');
    notify({ tone: 'info', title: 'Analysis started', message: `Running the demo analysis on ${snapshot.name}.` });

    // Bring the timeline and progress list into view so the scan is visible.
    timers.current.push(
      setTimeout(() => document.getElementById('forensic-timeline')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60),
    );

    ANALYSIS_STAGES.forEach((_, i) => {
      timers.current.push(setTimeout(() => setCompleted(i + 1), (i + 1) * STAGE_MS));
    });
    timers.current.push(
      setTimeout(() => {
        const next = createReport({ profile, inputName: snapshot.name, inputKind: snapshot.kind, actualDuration: snapshot.duration });
        setReport(next);
        setPhase('done');
        notify({
          tone: next.verdict === 'AUTHENTIC' ? 'success' : 'warning',
          title: 'Analysis complete',
          message: `${snapshot.name}: ${next.verdict}, score ${next.overallScore.toFixed(1)} out of 100, ${next.segments.length} suspicious ${next.segments.length === 1 ? 'segment' : 'segments'}.`,
          duration: 7000,
        });
      }, RUN_MS),
    );
  };

  const cancelAnalysis = () => {
    resetRun();
    notify({ tone: 'info', title: 'Analysis cancelled', message: 'No report was generated.' });
  };

  const exportReport = () => {
    if (!report) return;
    const slug = report.input.name.replace(/\.[^.]+$/, '').replace(/[^a-z0-9]+/gi, '-').toLowerCase();
    downloadJson(`verimodal-report-${slug}.json`, report);
    notify({ tone: 'success', title: 'Report exported', message: 'The JSON file was saved to your downloads.' });
  };

  // Clicking a marker on the timeline: highlight it, seek an uploaded clip, scroll to the details.
  const selectFromTimeline = (segment) => {
    setActiveSegmentId(segment.id);
    if (videoRef.current && upload) videoRef.current.currentTime = segment.start;
    document.getElementById(`segment-${segment.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const showOnTimeline = (segment) => {
    setActiveSegmentId(segment.id);
    if (videoRef.current && upload) videoRef.current.currentTime = segment.start;
    document.getElementById('forensic-timeline')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const timelineDuration = report?.duration ?? info.duration ?? FALLBACK_DURATION;
  const statusText =
    phase === 'running'
      ? `Analysis running: ${ANALYSIS_STAGES[Math.min(completed, ANALYSIS_STAGES.length - 1)]}`
      : phase === 'done' && report
        ? `Analysis complete. Verdict ${report.verdict}, score ${report.overallScore.toFixed(1)} out of 100.`
        : '';

  return (
    <>
      <PageHeader title="Video analysis">
        Pick a clip, run the demo analysis, and read the authenticity report with any suspicious segments it flags.
      </PageHeader>

      <p className="sr-only" role="status" aria-live="polite">
        {statusText}
      </p>

      <div className="analysis-grid">
        <VideoInputPanel
          samples={SAMPLES}
          selectedSampleId={sampleId}
          upload={upload}
          running={phase === 'running'}
          onSelectSample={handleSelectSample}
          onUpload={handleUpload}
          onClearUpload={handleClearUpload}
          onRun={runAnalysis}
        />
        <SelectedVideoCard
          info={info}
          phase={phase}
          report={report}
          videoRef={videoRef}
          onVideoMetadata={handleVideoMetadata}
          onVideoError={handleVideoError}
        />
      </div>

      <section className="card timeline-card" id="forensic-timeline" aria-labelledby="timeline-title">
        <header className="card__head">
          <h2 id="timeline-title" className="card__title-lg">
            Forensic timeline
          </h2>
          <span className="card__hint">{info.name}</span>
        </header>
        <ForensicTimeline
          duration={timelineDuration}
          segments={report?.segments ?? []}
          breakdown={report?.breakdown}
          seed={report ? `${report.input.name}:${report.profileId}` : 'idle'}
          status={phase}
          runMs={RUN_MS}
          activeId={activeSegmentId}
          onSelect={selectFromTimeline}
        />
      </section>

      {phase === 'running' && <AnalysisProgress stages={ANALYSIS_STAGES} completed={completed} onCancel={cancelAnalysis} />}

      {phase === 'done' && report && (
        <AuthenticityReport
          report={report}
          activeSegmentId={activeSegmentId}
          onShowOnTimeline={showOnTimeline}
          onExport={exportReport}
        />
      )}

      {phase === 'idle' && (
        <section className="card empty-report">
          <Play size={22} aria-hidden="true" />
          <div>
            <h2>No report yet</h2>
            <p>Select a clip and choose Run Demo Analysis. The score, modality breakdown and suspicious segments will appear here.</p>
          </div>
        </section>
      )}
    </>
  );
}
