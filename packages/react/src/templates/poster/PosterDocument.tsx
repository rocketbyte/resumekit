/*
 * GENERATED from poster.template.yaml by @resumekit/react's template compiler.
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
import { Avatar } from '../../kit/Avatar.js';
import { nameParts } from '../../kit/textShapes.js';
import { useContactLines } from '../../kit/contact.js';
import {
  documentStyle,
  documentStyleAttributes,
} from '../../kit/documentStyle.js';
import { Heading } from '../../kit/Heading.js';
import { LinkField } from '../../nodes/LinkField.js';
import {
  PosterCustomEntry,
  PosterEducationEntry,
  PosterExperienceEntry,
} from './entries.js';
import '../../kit/layout.css';
import '../../kit/contact-icons.css';
import './poster.css';
import { useEditorText, useDocumentText } from '../../i18n/index.js';

export interface PosterDocumentProps {
  resume: ResumeObject;
}

export function PosterDocument({ resume }: PosterDocumentProps) {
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
      className="tpl-poster"
      style={documentStyle('ps', style)}
      {...documentStyleAttributes(style)}
      aria-label={doc.t.resume}
      lang={doc.locale}
    >
      <header className="tpl-poster__head" data-layout="row" data-block>
        <div className="tpl-poster__identity">
          <Heading level={1} className="tpl-poster__name">
            <EditableText
              path="name"
              value={resume.name}
              shape={nameParts(
                'tpl-poster__name-first',
                'tpl-poster__name-last',
              )}
            />
          </Heading>

          {(resume.headline || authoring) && (
            <p className="tpl-poster__headline">
              <EditableText
                path="headline"
                value={resume.headline ?? ''}
                placeholder={placeholder('headline')}
              />
            </p>
          )}
        </div>

        <div className="tpl-poster__reach">
          <Avatar name={resume.name} className="tpl-poster__avatar" />

          {(contact.length > 0 || resume.links.length > 0 || authoring) && (
            <div className="tpl-poster__contact tpl-contact-icons">
              {contact.map(({ field, path, value, placeholder }) => (
                <p
                  key={path}
                  className={`tpl-poster__contact-item tpl-contact--${field}`}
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
                  <p className="tpl-poster__contact-item tpl-contact--link">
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
      </header>

      <div className="tpl-poster__body" data-layout="row">
        <div className="tpl-poster__main" data-flow>
          {(resume.summary || authoring) && (
            <DocumentSection
              id="summary"
              heading={resume.section_headings?.summary}
              title={doc.t.sections.summary}
              className="tpl-poster__section"
              headingClassName="tpl-poster__heading"
            >
              <p className="tpl-poster__prose" data-block>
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
              className="tpl-poster__section"
              headingClassName="tpl-poster__heading"
            >
              <Collection section="experience" items={resume.experience}>
                {({ item, path, chrome, itemProps }) => (
                  <PosterExperienceEntry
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
              className="tpl-poster__section"
              headingClassName="tpl-poster__heading"
            >
              <Collection section="education" items={resume.education}>
                {({ item, path, chrome, itemProps }) => (
                  <PosterEducationEntry
                    item={item}
                    path={path}
                    chrome={chrome}
                    itemProps={itemProps}
                  />
                )}
              </Collection>
            </DocumentSection>
          )}

          <CustomSections
            sections={resume.custom_sections}
            sectionClass="tpl-poster__section"
            headingClass="tpl-poster__heading"
            Entry={PosterCustomEntry}
          />
        </div>

        <div className="tpl-poster__side" data-flow>
          {(resume.skills.length > 0 || authoring) && (
            <DocumentSection
              id="skills"
              heading={resume.section_headings?.skills}
              title={doc.t.sections.skills}
              className="tpl-poster__section"
              headingClassName="tpl-poster__heading"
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
            title={doc.t.sections.keyAchievements}
            className="tpl-poster__section"
            headingClassName="tpl-poster__heading"
            items={resume.achievements}
            entryClassName="tpl-poster__described"
          />

          {(resume.certifications.length > 0 || authoring) && (
            <DocumentSection
              id="certifications"
              heading={resume.section_headings?.certifications}
              title={doc.t.sections.certifications}
              className="tpl-poster__section"
              headingClassName="tpl-poster__heading"
            >
              <div data-block data-split>
                <EditableBulletList
                  path="certifications"
                  items={resume.certifications}
                  placeholder={placeholder('certification')}
                />
              </div>
            </DocumentSection>
          )}

          <DescribedEntries
            id="courses"
            heading={resume.section_headings?.courses}
            title={doc.t.sections.courses}
            className="tpl-poster__section"
            headingClassName="tpl-poster__heading"
            items={resume.courses}
            entryClassName="tpl-poster__described"
          />

          <LanguageList
            items={resume.languages}
            heading={resume.section_headings?.languages}
            className="tpl-poster__section"
            headingClassName="tpl-poster__heading"
            rowClassName="tpl-poster__language"
          />

          <DescribedEntries
            id="passions"
            heading={resume.section_headings?.passions}
            title={doc.t.sections.interests}
            className="tpl-poster__section"
            headingClassName="tpl-poster__heading"
            items={resume.passions}
            entryClassName="tpl-poster__described"
          />
        </div>
      </div>
    </article>
  );
}
