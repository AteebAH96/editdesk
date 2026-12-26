import React from 'react';
import { Link } from 'react-router-dom';
import { Button, Icon } from '../components/UI.jsx';

const FLOW = [
  {
    number: '01',
    title: 'Send your brief',
    body: 'Add a title, edit type, description, reference links and deadline.',
  },
  {
    number: '02',
    title: 'Follow the edit',
    body: 'Check the current status as your project moves through the process.',
  },
  {
    number: '03',
    title: 'Talk with your editor',
    body: 'Use project messages to discuss the cut and any changes.',
  },
  {
    number: '04',
    title: 'Open your delivery',
    body: 'When the project is delivered, use its link to open the final video.',
  },
];

const SAMPLE_PROJECTS = [
  { title: 'Product launch reel', type: 'Social / 30 sec', status: 'In Progress', deadline: 'Aug 18' },
  { title: 'Studio brand story', type: 'Brand film', status: 'In Review', deadline: 'Aug 22' },
  { title: 'Weekend campaign', type: 'Promo / 15 sec', status: 'Delivered', deadline: 'Aug 24' },
];

export default function Landing() {
  return (
    <div className="landing">
      <section className="landing-hero">
        <div className="landing-copy">
          <p className="eyebrow"><span /> Video editing, with a clear process</p>
          <h1 className="display-heading">
            Your next video edit,<br />
            <em>in good hands.</em>
          </h1>
          <p className="landing-lede">
            Share your brief and reference links, follow your project’s status, and keep the
            conversation with your editor in one place. When your video is ready, open its
            delivery link.
          </p>
          <div className="landing-actions">
            <Button to="/register">Create an account <Icon name="arrow" size={16} /></Button>
            <Button to="/login" variant="quiet">Log in</Button>
          </div>
          <p className="landing-footnote">From your first brief to the final delivery link.</p>
        </div>

        <div className="landing-preview" aria-label="EditDesk project workspace preview">
          <div className="preview-bar">
            <span className="window-dots" aria-hidden="true"><i /><i /><i /></span>
            <span>Client workspace</span>
            <span className="preview-index">EDITDESK / 01</span>
          </div>
          <div className="preview-content">
            <div className="preview-title-row">
              <h2>My orders</h2>
              <span className="preview-sample-label">Sample projects</span>
            </div>
            <p className="preview-caption">Example projects shown for preview.</p>
            <div className="preview-table-head" aria-hidden="true">
              <span>Project</span><span>Status</span><span>Deadline</span>
            </div>
            <div className="preview-project-list" aria-label="Sample projects">
              {SAMPLE_PROJECTS.map((project) => (
                <div className="preview-project" key={project.title}>
                  <span className="preview-project-name"><strong>{project.title}</strong><small>{project.type}</small></span>
                  <span className={'preview-status preview-status-' + project.status.toLowerCase().replace(' ', '-')}>{project.status}</span>
                  <time>{project.deadline}</time>
                </div>
              ))}
            </div>
            <div className="preview-flow" aria-label="Project statuses">
              <span className="preview-stage preview-status-pending"><i />Pending</span>
              <span className="preview-stage preview-status-in-progress"><i />In Progress</span>
              <span className="preview-stage preview-status-in-review"><i />In Review</span>
              <span className="preview-stage preview-status-delivered"><i />Delivered</span>
            </div>
          </div>
        </div>
      </section>

      <section className="how-section" id="how-it-works">
        <div className="how-inner">
          <div className="how-heading-row">
            <div>
              <p className="section-kicker">How it works</p>
              <h2>A considered process,<br />from brief to final cut.</h2>
            </div>
            <p className="how-aside">
              Your project brief, status and editor conversation stay together in one place.
            </p>
          </div>
          <div className="flow-grid">
            {FLOW.map((item) => (
              <article className="flow-step" key={item.number}>
                <span className="flow-number">{item.number} <i>/</i></span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="landing-end">
        <div>
          <h2>Ready to start a project?</h2>
          <p>Create an account to send your brief and follow the edit.</p>
        </div>
        <div className="landing-end-actions">
          <Button to="/register">Create an account <Icon name="arrow" size={16} /></Button>
          <Button to="/login" variant="quiet">Log in</Button>
        </div>
      </section>
      <p className="landing-footer">EditDesk — from brief to final cut.</p>
    </div>
  );
}
