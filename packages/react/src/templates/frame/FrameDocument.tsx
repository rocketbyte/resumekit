/*
 * GENERATED from frame.template.yaml by @resumekit/react's template compiler.
 * Do not edit: change the description and run the package's
 * `generate-templates` script. `check-templates` fails when they disagree.
 */
import type { ResumeObject } from '@resumekit/schema';
import { useDocumentStyle } from '../../presentation-context.js';
import { useAuthoring } from '../../collections/authoring-context.js';
import { EditableText } from '../../nodes/EditableText.js';
import { EditableBulletList } from '../../nodes/EditableBulletList.js';
import { CustomSections } from '../../nodes/CustomSections.js';
import { Collection } from '../../collections/Collection.js';
import { DocumentSection } from '../../kit/DocumentSection.js';
import { DescribedEntries } from '../../kit/DescribedEntries.js';
import { LanguageList } from '../../kit/LanguageList.js';
import { GridSkillGroup } from '../../kit/GridSkillGroup.js';
import { useContactLines } from '../../kit/contact.js';
import {
  documentStyle,
  documentStyleAttributes,
} from '../../kit/documentStyle.js';
import { Heading } from '../../kit/Heading.js';
import { LinkField } from '../../nodes/LinkField.js';
import {
  FrameCustomEntry,
  FrameEducationEntry,
  FrameExperienceEntry,
} from './entries.js';
import './frame.css';
import { useEditorText, useDocumentText } from '../../i18n/index.js';

export interface FrameDocumentProps {
  resume: ResumeObject;
}

export function FrameDocument({ resume }: FrameDocumentProps) {
  const { placeholder } = useEditorText();
  const doc = useDocumentText();
  const style = useDocumentStyle();
  const authoring = useAuthoring() !== null;

  const contact = useContactLines(
    resume.contact,
    ['phone', 'email', 'location'],
    authoring,
  );

  return (
    <article
      className="tpl-frame"
      style={documentStyle('fr', style)}
      {...documentStyleAttributes(style)}
      aria-label={doc.t.resume}
      lang={doc.locale}
    >
      <div className="tpl-frame__sheet tpl-sheet-tall">
        <header className="tpl-frame__head" data-block>
          <Heading level={1} className="tpl-frame__name">
            <EditableText path="name" value={resume.name} />
          </Heading>

          {(resume.headline || authoring) && (
            <p className="tpl-frame__headline">
              <EditableText
                path="headline"
                value={resume.headline ?? ''}
                placeholder={placeholder('headline')}
              />
            </p>
          )}

          {(contact.length > 0 || resume.links.length > 0 || authoring) && (
            <p className="tpl-frame__contact">
              {contact
                .filter(({ field }) => ['phone', 'email'].includes(field))
                .map(({ field, path, value, placeholder }) => (
                  <span
                    key={path}
                    className={`tpl-frame__contact-item tpl-contact--${field}`}
                  >
                    <EditableText
                      path={path}
                      value={value}
                      placeholder={placeholder}
                    />
                  </span>
                ))}
              <Collection
                section="links"
                items={resume.links}
                gap={false}
                emptyAdd="inline"
              >
                {({ item, path, chrome, itemProps, justAdded }) => (
                  <span className="tpl-frame__contact-item tpl-contact--link">
                    <span {...itemProps}>
                      {chrome}
                      <LinkField
                        item={item}
                        path={path}
                        justAdded={justAdded}
                      />
                    </span>
                  </span>
                )}
              </Collection>
              {contact
                .filter(({ field }) => ['location'].includes(field))
                .map(({ field, path, value, placeholder }) => (
                  <span
                    key={path}
                    className={`tpl-frame__contact-item tpl-contact--${field}`}
                  >
                    <EditableText
                      path={path}
                      value={value}
                      placeholder={placeholder}
                    />
                  </span>
                ))}
            </p>
          )}
        </header>

        {(resume.summary || authoring) && (
          <DocumentSection
            id="summary"
            heading={resume.section_headings?.summary}
            title={doc.t.sections.summary}
            className="tpl-frame__section"
            headingClassName="tpl-frame__heading"
          >
            <p className="tpl-frame__prose" data-block>
              <EditableText
                path="summary"
                value={resume.summary ?? ''}
                placeholder={placeholder('summary')}
                multiline
              />
            </p>
          </DocumentSection>
        )}

        {(resume.experience.length > 0 || authoring) && (
          <DocumentSection
            id="experience"
            heading={resume.section_headings?.experience}
            title={doc.t.sections.experience}
            className="tpl-frame__section"
            headingClassName="tpl-frame__heading"
          >
            <Collection section="experience" items={resume.experience}>
              {({ item, path, chrome, itemProps }) => (
                <FrameExperienceEntry
                  item={item}
                  path={path}
                  chrome={chrome}
                  itemProps={itemProps}
                />
              )}
            </Collection>
          </DocumentSection>
        )}

        {(resume.skills.length > 0 || authoring) && (
          <DocumentSection
            id="skills"
            heading={resume.section_headings?.skills}
            title={doc.t.sections.skills}
            className="tpl-frame__section"
            headingClassName="tpl-frame__heading"
          >
            <div className="tpl-skill-grid">
              <Collection section="skills" items={resume.skills}>
                {({ item, path, chrome, itemProps }) => (
                  <GridSkillGroup
                    item={item}
                    path={path}
                    chrome={chrome}
                    itemProps={itemProps}
                  />
                )}
              </Collection>
            </div>
          </DocumentSection>
        )}

        {(resume.education.length > 0 || authoring) && (
          <DocumentSection
            id="education"
            heading={resume.section_headings?.education}
            title={doc.t.sections.education}
            className="tpl-frame__section"
            headingClassName="tpl-frame__heading"
          >
            <Collection section="education" items={resume.education}>
              {({ item, path, chrome, itemProps }) => (
                <FrameEducationEntry
                  item={item}
                  path={path}
                  chrome={chrome}
                  itemProps={itemProps}
                />
              )}
            </Collection>
          </DocumentSection>
        )}

        {(resume.certifications.length > 0 || authoring) && (
          <DocumentSection
            id="certifications"
            heading={resume.section_headings?.certifications}
            title={doc.t.sections.certifications}
            className="tpl-frame__section"
            headingClassName="tpl-frame__heading"
          >
            <div className="tpl-frame__listed" data-block data-split>
              <EditableBulletList
                path="certifications"
                items={resume.certifications}
                placeholder={placeholder('certification')}
              />
            </div>
          </DocumentSection>
        )}

        <DescribedEntries
          id="achievements"
          heading={resume.section_headings?.achievements}
          title={doc.t.sections.achievements}
          className="tpl-frame__section"
          headingClassName="tpl-frame__heading"
          items={resume.achievements}
          entryClassName="tpl-frame__described"
        />

        <LanguageList
          items={resume.languages}
          heading={resume.section_headings?.languages}
          className="tpl-frame__section"
          headingClassName="tpl-frame__heading"
          rowClassName="tpl-frame__language"
        />

        <DescribedEntries
          id="courses"
          heading={resume.section_headings?.courses}
          title={doc.t.sections.courses}
          className="tpl-frame__section"
          headingClassName="tpl-frame__heading"
          items={resume.courses}
          entryClassName="tpl-frame__described"
        />

        <DescribedEntries
          id="passions"
          heading={resume.section_headings?.passions}
          title={doc.t.sections.interests}
          className="tpl-frame__section"
          headingClassName="tpl-frame__heading"
          items={resume.passions}
          entryClassName="tpl-frame__described"
        />

        <CustomSections
          sections={resume.custom_sections}
          sectionClass="tpl-frame__section"
          headingClass="tpl-frame__heading"
          Entry={FrameCustomEntry}
        />
      </div>
    </article>
  );
}
