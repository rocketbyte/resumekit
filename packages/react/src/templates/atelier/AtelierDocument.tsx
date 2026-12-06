/*
 * GENERATED from atelier.template.yaml by @resumekit/react's template compiler.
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
  AtelierCustomEntry,
  AtelierEducationEntry,
  AtelierExperienceEntry,
} from './entries.js';
import '../../kit/layout.css';
import './atelier.css';
import { useEditorText, useDocumentText } from '../../i18n/index.js';

export interface AtelierDocumentProps {
  resume: ResumeObject;
}

export function AtelierDocument({ resume }: AtelierDocumentProps) {
  const { placeholder } = useEditorText();
  const doc = useDocumentText();
  const style = useDocumentStyle();
  const authoring = useAuthoring() !== null;

  const contact = useContactLines(
    resume.contact,
    ['email', 'phone', 'location'],
    authoring,
  );

  return (
    <article
      className="tpl-atelier"
      style={documentStyle('at', style)}
      {...documentStyleAttributes(style)}
      aria-label={doc.t.resume}
      lang={doc.locale}
    >
      <div className="tpl-atelier__body" data-layout="row">
        <header className="tpl-atelier__spine" data-flow data-block>
          <Heading level={1} className="tpl-atelier__name">
            <EditableText path="name" value={resume.name} />
          </Heading>
        </header>

        <div className="tpl-atelier__main" data-flow>
          <div className="tpl-atelier__intro" data-block>
            {(resume.headline || authoring) && (
              <p className="tpl-atelier__headline">
                <EditableText
                  path="headline"
                  value={resume.headline ?? ''}
                  placeholder={placeholder('headline')}
                />
              </p>
            )}

            {(contact.length > 0 || resume.links.length > 0 || authoring) && (
              <div className="tpl-atelier__contact">
                {contact.map(({ field, path, value, placeholder }) => (
                  <p
                    key={path}
                    className={`tpl-atelier__contact-item tpl-contact--${field}`}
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
                    <p className="tpl-atelier__contact-item tpl-contact--link">
                      <span {...itemProps}>
                        {chrome}
                        <LinkField
                          item={item}
                          path={path}
                          justAdded={justAdded}
                        />
                      </span>
                    </p>
                  )}
                </Collection>
              </div>
            )}
          </div>

          {(resume.summary || authoring) && (
            <DocumentSection
              id="summary"
              heading={resume.section_headings?.summary}
              title={doc.t.sections.summary}
              className="tpl-atelier__section"
              headingClassName="tpl-atelier__heading"
            >
              <p className="tpl-atelier__prose" data-block>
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
              className="tpl-atelier__section"
              headingClassName="tpl-atelier__heading"
            >
              <Collection section="experience" items={resume.experience}>
                {({ item, path, chrome, itemProps }) => (
                  <AtelierExperienceEntry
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
              className="tpl-atelier__section"
              headingClassName="tpl-atelier__heading"
            >
              <Collection section="education" items={resume.education}>
                {({ item, path, chrome, itemProps }) => (
                  <AtelierEducationEntry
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
              className="tpl-atelier__section"
              headingClassName="tpl-atelier__heading"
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

          <DescribedEntries
            id="achievements"
            heading={resume.section_headings?.achievements}
            title={doc.t.sections.achievements}
            className="tpl-atelier__section"
            headingClassName="tpl-atelier__heading"
            items={resume.achievements}
            entryClassName="tpl-atelier__described"
          />

          {(resume.certifications.length > 0 || authoring) && (
            <DocumentSection
              id="certifications"
              heading={resume.section_headings?.certifications}
              title={doc.t.sections.certifications}
              className="tpl-atelier__section"
              headingClassName="tpl-atelier__heading"
            >
              <div className="tpl-atelier__listed" data-block data-split>
                <EditableBulletList
                  path="certifications"
                  items={resume.certifications}
                  placeholder={placeholder('certification')}
                />
              </div>
            </DocumentSection>
          )}

          <LanguageList
            items={resume.languages}
            heading={resume.section_headings?.languages}
            className="tpl-atelier__section"
            headingClassName="tpl-atelier__heading"
            rowClassName="tpl-atelier__language"
          />

          <DescribedEntries
            id="courses"
            heading={resume.section_headings?.courses}
            title={doc.t.sections.courses}
            className="tpl-atelier__section"
            headingClassName="tpl-atelier__heading"
            items={resume.courses}
            entryClassName="tpl-atelier__described"
          />

          <DescribedEntries
            id="passions"
            heading={resume.section_headings?.passions}
            title={doc.t.sections.interests}
            className="tpl-atelier__section"
            headingClassName="tpl-atelier__heading"
            items={resume.passions}
            entryClassName="tpl-atelier__described"
          />

          <CustomSections
            sections={resume.custom_sections}
            sectionClass="tpl-atelier__section"
            headingClass="tpl-atelier__heading"
            Entry={AtelierCustomEntry}
          />
        </div>
      </div>
    </article>
  );
}
