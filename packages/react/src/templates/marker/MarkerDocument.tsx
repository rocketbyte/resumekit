/*
 * GENERATED from marker.template.yaml by @resumekit/react's template compiler.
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
import { TagSkillGroup } from '../../kit/TagSkillGroup.js';
import { useContactLines } from '../../kit/contact.js';
import {
  documentStyle,
  documentStyleAttributes,
} from '../../kit/documentStyle.js';
import { Heading } from '../../kit/Heading.js';
import { LinkField } from '../../nodes/LinkField.js';
import {
  MarkerCustomEntry,
  MarkerEducationEntry,
  MarkerExperienceEntry,
} from './entries.js';
import '../../kit/layout.css';
import '../../kit/contact-icons.css';
import './marker.css';
import { useEditorText, useDocumentText } from '../../i18n/index.js';

export interface MarkerDocumentProps {
  resume: ResumeObject;
}

export function MarkerDocument({ resume }: MarkerDocumentProps) {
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
      className="tpl-marker"
      style={documentStyle('mk', style)}
      {...documentStyleAttributes(style)}
      aria-label={doc.t.resume}
      lang={doc.locale}
    >
      <header className="tpl-marker__head" data-layout="row" data-block>
        <div className="tpl-marker__identity">
          <Heading level={1} className="tpl-marker__name">
            <EditableText path="name" value={resume.name} />
          </Heading>

          {(resume.headline || authoring) && (
            <p className="tpl-marker__headline">
              <EditableText
                path="headline"
                value={resume.headline ?? ''}
                placeholder={placeholder('headline')}
              />
            </p>
          )}
        </div>

        {(contact.length > 0 || resume.links.length > 0 || authoring) && (
          <div className="tpl-marker__contact tpl-contact-icons">
            {contact.map(({ field, path, value, placeholder }) => (
              <p
                key={path}
                className={`tpl-marker__contact-item tpl-contact--${field}`}
              >
                <EditableText
                  path={path}
                  value={value}
                  placeholder={placeholder}
                />
              </p>
            ))}
            <Collection
              section="links"
              items={resume.links}
              gap={false}
              emptyAdd="inline"
            >
              {({ item, path, chrome, itemProps, justAdded }) => (
                <p className="tpl-marker__contact-item tpl-contact--link">
                  <span {...itemProps}>
                    {chrome}
                    <LinkField item={item} path={path} justAdded={justAdded} />
                  </span>
                </p>
              )}
            </Collection>
          </div>
        )}
      </header>

      {(resume.summary || authoring) && (
        <DocumentSection
          id="summary"
          heading={resume.section_headings?.summary}
          title={doc.t.sections.summary}
          className="tpl-marker__section"
          headingClassName="tpl-marker__heading"
        >
          <p className="tpl-marker__prose" data-block>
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
          className="tpl-marker__section"
          headingClassName="tpl-marker__heading"
        >
          <Collection section="experience" items={resume.experience}>
            {({ item, path, chrome, itemProps }) => (
              <MarkerExperienceEntry
                item={item}
                path={path}
                chrome={chrome}
                itemProps={itemProps}
              />
            )}
          </Collection>
        </DocumentSection>
      )}

      {(resume.education.length > 0 || authoring) && (
        <DocumentSection
          id="education"
          heading={resume.section_headings?.education}
          title={doc.t.sections.education}
          className="tpl-marker__section"
          headingClassName="tpl-marker__heading"
        >
          <Collection section="education" items={resume.education}>
            {({ item, path, chrome, itemProps }) => (
              <MarkerEducationEntry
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
          className="tpl-marker__section"
          headingClassName="tpl-marker__heading"
        >
          <div className="tpl-skill-tags">
            <Collection section="skills" items={resume.skills}>
              {({ item, path, chrome, itemProps }) => (
                <TagSkillGroup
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

      {(resume.certifications.length > 0 || authoring) && (
        <DocumentSection
          id="certifications"
          heading={resume.section_headings?.certifications}
          title={doc.t.sections.certifications}
          className="tpl-marker__section"
          headingClassName="tpl-marker__heading"
        >
          <div className="tpl-marker__listed" data-block data-split>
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
        className="tpl-marker__section"
        headingClassName="tpl-marker__heading"
        items={resume.achievements}
        entryClassName="tpl-marker__described"
      />

      <LanguageList
        items={resume.languages}
        heading={resume.section_headings?.languages}
        className="tpl-marker__section"
        headingClassName="tpl-marker__heading"
        rowClassName="tpl-marker__language"
      />

      <DescribedEntries
        id="courses"
        heading={resume.section_headings?.courses}
        title={doc.t.sections.courses}
        className="tpl-marker__section"
        headingClassName="tpl-marker__heading"
        items={resume.courses}
        entryClassName="tpl-marker__described"
      />

      <DescribedEntries
        id="passions"
        heading={resume.section_headings?.passions}
        title={doc.t.sections.interests}
        className="tpl-marker__section"
        headingClassName="tpl-marker__heading"
        items={resume.passions}
        entryClassName="tpl-marker__described"
      />

      <CustomSections
        sections={resume.custom_sections}
        sectionClass="tpl-marker__section"
        headingClass="tpl-marker__heading"
        Entry={MarkerCustomEntry}
      />
    </article>
  );
}
