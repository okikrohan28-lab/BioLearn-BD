/**
 * Abstract Creator in the Factory Method pattern for Topic Content Blocks.
 */
export class ContentBlockCreator {
  createBlock(_order) {
    throw new Error('createBlock() must be implemented by a concrete ContentBlockCreator');
  }
}

export class ParagraphBlockCreator extends ContentBlockCreator {
  createBlock(order) {
    return {
      block_type: 'paragraph',
      content: '',
      image_url: '',
      image_caption: '',
      order,
    };
  }
}

export class HeadingBlockCreator extends ContentBlockCreator {
  createBlock(order) {
    return {
      block_type: 'heading',
      content: '',
      image_url: '',
      image_caption: '',
      order,
    };
  }
}

export class SubheadingBlockCreator extends ContentBlockCreator {
  createBlock(order) {
    return {
      block_type: 'subheading',
      content: '',
      image_url: '',
      image_caption: '',
      order,
    };
  }
}

export class ImageBlockCreator extends ContentBlockCreator {
  createBlock(order) {
    return {
      block_type: 'image',
      content: '',
      image_url: '',
      image_caption: '',
      order,
    };
  }
}

export class NoteBlockCreator extends ContentBlockCreator {
  createBlock(order) {
    return {
      block_type: 'note',
      content: '',
      image_url: '',
      image_caption: '',
      order,
    };
  }
}

export class ContentBlockFactory {
  static getCreator(type) {
    switch (type) {
      case 'heading':
        return new HeadingBlockCreator();
      case 'subheading':
        return new SubheadingBlockCreator();
      case 'image':
        return new ImageBlockCreator();
      case 'note':
        return new NoteBlockCreator();
      case 'paragraph':
      default:
        return new ParagraphBlockCreator();
    }
  }

  static createBlock(type, order) {
    return ContentBlockFactory.getCreator(type).createBlock(order);
  }
}
